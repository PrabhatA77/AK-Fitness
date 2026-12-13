import mongoose from "mongoose";

import User from "../models/User.js";
import Membership from "../models/Membership.js";
import Payment from "../models/Payment.js";

import AppError from "../utils/AppError.js";

import {
  getISTDateKey,
  getMonthStartIST,
  getAttendanceDateRange,
} from "../utils/attendanceUtils.js";

import {
  getMembershipStatus,
} from "../utils/membershipUtils.js";

import {
  PAYMENT_METHODS,
  validatePayment,
  validateObjectId,
  getPaymentSummary,
  getPagination,
  formatPagination,
  escapeRegex,
} from "../utils/paymentUtils.js";

// ======================================
// FORMAT PAYMENT RESPONSE
// ======================================

const formatPayment = (payment) => ({
  id: payment._id.toString(),

  receiptNumber: payment.receiptNumber,
  requestId: payment.requestId,

  userId: payment.userId.toString(),

  membershipId:
    payment.membershipId.toString(),

  membershipPeriodId:
    payment.membershipPeriodId.toString(),

  memberName: payment.memberName,
  memberPhone: payment.memberPhone,

  planName: payment.planName,

  planPriceInPaise:
    payment.planPriceInPaise,

  amountInPaise:
    payment.amountInPaise,

  paidBeforeInPaise:
    payment.paidBeforeInPaise,

  paidAfterInPaise:
    payment.paidAfterInPaise,

  balanceAfterInPaise:
    payment.balanceAfterInPaise,

  method: payment.method,

  transactionReference:
    payment.transactionReference,

  paidAt: payment.paidAt,
  paymentDate: payment.paymentDate,

  recordedBy:
    payment.recordedBy.toString(),
});

// ======================================
// DUPLICATE REQUEST VALIDATION
// ======================================

const verifyExistingPayment = (
  payment,
  payload
) => {
  const matches =
    payment.userId.toString() ===
      payload.memberId &&

    payment.membershipPeriodId.toString() ===
      payload.membershipPeriodId &&

    payment.amountInPaise ===
      payload.amountInPaise &&

    payment.method ===
      payload.method &&

    payment.transactionReference ===
      payload.transactionReference;

  if (!matches) {
    throw new AppError(
      "This payment request ID was already used with different information",
      409
    );
  }

  return payment;
};

// ======================================
// RECORD PAYMENT
// ======================================

export const recordPayment = async (
  req,
  res
) => {
  const payload = validatePayment(req.body);

  // Safe retry of an already completed payment

  const existingPayment = await Payment.findOne({
    requestId: payload.requestId,
  });

  if (existingPayment) {
    verifyExistingPayment(
      existingPayment,
      payload
    );

    return res.status(200).json({
      success: true,
      message: "Payment was already recorded",
      replayed: true,

      payment: formatPayment(
        existingPayment
      ),
    });
  }

  const session = await mongoose.startSession();

  let payment;
  let replayed = false;

  try {
    await session.withTransaction(async () => {
      replayed = false;

      // Check again inside the transaction

      const existing = await Payment.findOne({
        requestId: payload.requestId,
      }).session(session);

      if (existing) {
        payment = verifyExistingPayment(
          existing,
          payload
        );

        replayed = true;
        return;
      }

      // Find member account

      const user = await User.findOne({
        _id: payload.memberId,
        role: "member",
      })
        .select("name phone isActive")
        .session(session);

      if (!user) {
        throw new AppError(
          "Member not found",
          404
        );
      }

      // Find the member's membership

      const membership =
        await Membership.findOne({
          userId: user._id,
        }).session(session);

      if (!membership) {
        throw new AppError(
          "Membership not found",
          404
        );
      }

      // Find the exact membership period

      const period = membership.periods.id(
        payload.membershipPeriodId
      );

      if (!period) {
        throw new AppError(
          "Membership period not found",
          404
        );
      }

      const summary =
        getPaymentSummary(period);

      if (summary.dueInPaise === 0) {
        throw new AppError(
          "This membership is already fully paid",
          409
        );
      }

      if (
        payload.amountInPaise >
        summary.dueInPaise
      ) {
        throw new AppError(
          "Payment cannot exceed the outstanding amount",
          400
        );
      }

      const paidBeforeInPaise =
        summary.paidInPaise;

      const paidAfterInPaise =
        paidBeforeInPaise +
        payload.amountInPaise;

      const balanceAfterInPaise =
        period.priceInPaise -
        paidAfterInPaise;

      // Update membership balance

      period.paidInPaise = paidAfterInPaise;

      await membership.save({ session });

      // Create unique receipt

      const paymentId =
        new mongoose.Types.ObjectId();

      const receiptNumber =
        `AK-PAY-${paymentId.toString().toUpperCase()}`;

      const now = new Date();

      [payment] = await Payment.create(
        [
          {
            _id: paymentId,

            userId: user._id,

            membershipId: membership._id,

            membershipPeriodId: period._id,

            receiptNumber,

            requestId: payload.requestId,

            memberName: user.name,
            memberPhone: user.phone,

            planName: period.planName,

            planPriceInPaise:
              period.priceInPaise,

            amountInPaise:
              payload.amountInPaise,

            paidBeforeInPaise,

            paidAfterInPaise,

            balanceAfterInPaise,

            method: payload.method,

            transactionReference:
              payload.transactionReference,

            paidAt: now,

            paymentDate:
              getISTDateKey(now),

            recordedBy: req.user._id,
          },
        ],
        { session }
      );
    });
  } catch (error) {
    // Handle simultaneous duplicate requests

    if (
      error.code === 11000 ||
      error.name === "VersionError"
    ) {
      const existing = await Payment.findOne({
        requestId: payload.requestId,
      });

      if (existing) {
        payment = verifyExistingPayment(
          existing,
          payload
        );

        replayed = true;
      } else {
        throw new AppError(
          "Payment information changed. Refresh and try again.",
          409
        );
      }
    } else {
      throw error;
    }
  } finally {
    await session.endSession();
  }

  res.status(replayed ? 200 : 201).json({
    success: true,

    message: replayed
      ? "Payment was already recorded"
      : "Payment recorded successfully",

    replayed,

    payment: formatPayment(payment),
  });
};

// ======================================
// SHARED PAYMENT HISTORY
// ======================================

const listPayments = async (
  req,
  res,
  ownUserId = null
) => {
  const { page, limit, skip } =
    getPagination(req.query);

  const query = {};

  // Personal payment history

  if (ownUserId) {
    query.userId = ownUserId;
  } else {
    // Filter management payments by member

    if (req.query.memberId !== undefined) {
      query.userId = validateObjectId(
        req.query.memberId,
        "member ID"
      );
    }

    // Search by member or receipt information

    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim().slice(0, 100)
        : "";

    if (search) {
      const regex = new RegExp(
        escapeRegex(search),
        "i"
      );

      query.$or = [
        { memberName: regex },
        { memberPhone: regex },
        { receiptNumber: regex },
        { transactionReference: regex },
      ];
    }
  }

  // Filter by membership period

  if (
    req.query.membershipPeriodId !== undefined
  ) {
    query.membershipPeriodId =
      validateObjectId(
        req.query.membershipPeriodId,
        "membership period ID"
      );
  }

  // Filter payment method

  if (
    req.query.method !== undefined &&
    req.query.method !== "all"
  ) {
    if (
      !PAYMENT_METHODS.includes(
        req.query.method
      )
    ) {
      throw new AppError(
        "Invalid payment method",
        400
      );
    }

    query.method = req.query.method;
  }

  // Optional date range

  if (
    req.query.from !== undefined ||
    req.query.to !== undefined
  ) {
    const { from, to } =
      getAttendanceDateRange(req.query);

    query.paymentDate = {
      $gte: from,
      $lte: to,
    };
  }

  const [payments, total] =
    await Promise.all([
      Payment.find(query)
        .sort({
          paidAt: -1,
          _id: -1,
        })
        .skip(skip)
        .limit(limit)
        .lean(),

      Payment.countDocuments(query),
    ]);

  res.json({
    success: true,

    payments: payments.map(formatPayment),

    pagination: formatPagination(
      page,
      limit,
      total
    ),
  });
};

// ======================================
// GET MANAGEMENT PAYMENTS
// ======================================

export const getPayments = async (
  req,
  res
) => {
  await listPayments(req, res);
};

// ======================================
// GET PERSONAL PAYMENTS
// ======================================

export const getMyPayments = async (
  req,
  res
) => {
  await listPayments(
    req,
    res,
    req.user._id
  );
};

// ======================================
// GET PAYMENT RECEIPT
// ======================================

export const getPaymentById = async (
  req,
  res
) => {
  const id = validateObjectId(
    req.params.id,
    "payment ID"
  );

  const query = { _id: id };

  // Members can access only their own receipts

  if (req.user.role === "member") {
    query.userId = req.user._id;
  }

  const payment =
    await Payment.findOne(query).lean();

  if (!payment) {
    throw new AppError(
      "Payment receipt not found",
      404
    );
  }

  res.json({
    success: true,
    payment: formatPayment(payment),
  });
};

// ======================================
// BUILD MEMBERSHIP BALANCE PIPELINE
// ======================================

const buildBalancePipeline = (
  userId = null
) => [
  ...(userId
    ? [
        {
          $match: {
            userId: new mongoose.Types.ObjectId(
              userId.toString()
            ),
          },
        },
      ]
    : []),

  // Separate every membership period

  {
    $unwind: "$periods",
  },

  // Existing memberships may not yet
  // contain the paidInPaise field

  {
    $set: {
      priceInPaise:
        "$periods.priceInPaise",

      paidInPaise: {
        $ifNull: [
          "$periods.paidInPaise",
          0,
        ],
      },
    },
  },

  {
    $set: {
      dueInPaise: {
        $max: [
          0,
          {
            $subtract: [
              "$priceInPaise",
              "$paidInPaise",
            ],
          },
        ],
      },
    },
  },

  {
    $set: {
      paymentStatus: {
        $cond: [
          {
            $eq: ["$dueInPaise", 0],
          },
          "paid",
          {
            $cond: [
              {
                $gt: ["$paidInPaise", 0],
              },
              "partial",
              "unpaid",
            ],
          },
        ],
      },
    },
  },
];

// ======================================
// SHARED DUES DIRECTORY
// ======================================

const listDues = async (
  req,
  res,
  ownUserId = null
) => {
  const { page, limit, skip } =
    getPagination(req.query);

  let userId = ownUserId;

  if (
    !ownUserId &&
    req.query.memberId !== undefined
  ) {
    userId = validateObjectId(
      req.query.memberId,
      "member ID"
    );
  }

  const status =
    req.query.status ?? "outstanding";

  if (
    ![
      "all",
      "outstanding",
      "paid",
      "partial",
      "unpaid",
    ].includes(status)
  ) {
    throw new AppError(
      "Invalid payment status",
      400
    );
  }

  const pipeline =
    buildBalancePipeline(userId);

  // Payment status filter

  if (status === "outstanding") {
    pipeline.push({
      $match: {
        dueInPaise: { $gt: 0 },
      },
    });
  } else if (status !== "all") {
    pipeline.push({
      $match: {
        paymentStatus: status,
      },
    });
  }

  // Connect with member accounts

  pipeline.push(
    {
      $lookup: {
        from: User.collection.name,
        localField: "userId",
        foreignField: "_id",
        as: "member",
      },
    },
    {
      $unwind: "$member",
    },
    {
      $match: {
        "member.role": "member",
      },
    }
  );

  // Search management dues by name or phone

  if (!ownUserId) {
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim().slice(0, 60)
        : "";

    if (search) {
      const regex = new RegExp(
        escapeRegex(search),
        "i"
      );

      pipeline.push({
        $match: {
          $or: [
            { "member.name": regex },
            { "member.phone": regex },
          ],
        },
      });
    }
  }

  // Return paginated data and total
  // matching dues using one aggregation

  pipeline.push({
    $facet: {
      records: [
        {
          $sort: {
            "periods.startDate": -1,
            "periods._id": -1,
          },
        },
        {
          $skip: skip,
        },
        {
          $limit: limit,
        },
        {
          $project: {
            userId: 1,

            memberName: "$member.name",

            memberPhone: "$member.phone",

            isActive: "$member.isActive",

            membershipPeriodId:
              "$periods._id",

            planName: "$periods.planName",

            startDate: "$periods.startDate",

            endDate: "$periods.endDate",

            priceInPaise: 1,
            paidInPaise: 1,
            dueInPaise: 1,
            paymentStatus: 1,
          },
        },
      ],

      metadata: [
        {
          $count: "total",
        },
      ],

      summary: [
        {
          $group: {
            _id: null,
            totalDueInPaise: {
              $sum: "$dueInPaise",
            },
          },
        },
      ],
    },
  });

  const [result] =
    await Membership.aggregate(pipeline);

  const now = new Date();

  const records =
    result?.records ?? [];

  const dues = records.map((record) => ({
    membershipId: record._id.toString(),

    userId: record.userId.toString(),

    membershipPeriodId:
      record.membershipPeriodId.toString(),

    memberName: record.memberName,
    memberPhone: record.memberPhone,
    isActive: record.isActive,

    planName: record.planName,

    startDate: record.startDate,
    endDate: record.endDate,

    membershipStatus: getMembershipStatus(
      record,
      now
    ),

    priceInPaise: record.priceInPaise,
    paidInPaise: record.paidInPaise,
    dueInPaise: record.dueInPaise,

    paymentStatus: record.paymentStatus,
  }));

  const total =
    result?.metadata?.[0]?.total ?? 0;

  res.json({
    success: true,

    dues,

    totalDueInPaise:
      result?.summary?.[0]?.totalDueInPaise ?? 0,

    pagination: formatPagination(
      page,
      limit,
      total
    ),
  });
};

// ======================================
// GET ALL MEMBERSHIP DUES
// ======================================

export const getDues = async (
  req,
  res
) => {
  await listDues(req, res);
};

// ======================================
// GET PERSONAL MEMBERSHIP DUES
// ======================================

export const getMyDues = async (
  req,
  res
) => {
  await listDues(
    req,
    res,
    req.user._id
  );
};

// ======================================
// OWNER FINANCIAL STATISTICS
// ======================================

export const getPaymentStats = async (
  req,
  res
) => {
  const now = new Date();

  const today = getISTDateKey(now);

  const monthStart =
    getMonthStartIST(now);

  const [revenueResult, dueResult] =
    await Promise.all([
      // Revenue collected in current month

      Payment.aggregate([
        {
          $match: {
            paymentDate: {
              $gte: monthStart,
              $lte: today,
            },
          },
        },

        {
          $facet: {
            totals: [
              {
                $group: {
                  _id: null,

                  monthlyRevenueInPaise: {
                    $sum: "$amountInPaise",
                  },

                  monthlyPaymentCount: {
                    $sum: 1,
                  },

                  todayRevenueInPaise: {
                    $sum: {
                      $cond: [
                        {
                          $eq: [
                            "$paymentDate",
                            today,
                          ],
                        },
                        "$amountInPaise",
                        0,
                      ],
                    },
                  },
                },
              },
            ],

            byMethod: [
              {
                $group: {
                  _id: "$method",

                  amountInPaise: {
                    $sum: "$amountInPaise",
                  },

                  count: {
                    $sum: 1,
                  },
                },
              },
            ],
          },
        },
      ]),

      // Outstanding dues across all periods

      Membership.aggregate([
        ...buildBalancePipeline(),

        {
          $match: {
            dueInPaise: { $gt: 0 },
          },
        },

        {
          $group: {
            _id: null,

            totalDueInPaise: {
              $sum: "$dueInPaise",
            },

            unpaidPeriods: {
              $sum: 1,
            },
          },
        },
      ]),
    ]);

  const revenue =
    revenueResult[0]?.totals?.[0];

  const methodResults =
    revenueResult[0]?.byMethod ?? [];

  const dueSummary = dueResult[0];

  const byMethod = PAYMENT_METHODS.map(
    (method) => {
      const result = methodResults.find(
        (item) => item._id === method
      );

      return {
        method,

        amountInPaise:
          result?.amountInPaise ?? 0,

        count: result?.count ?? 0,
      };
    }
  );

  res.json({
    success: true,

    stats: {
      todayRevenueInPaise:
        revenue?.todayRevenueInPaise ?? 0,

      monthlyRevenueInPaise:
        revenue?.monthlyRevenueInPaise ?? 0,

      monthlyPaymentCount:
        revenue?.monthlyPaymentCount ?? 0,

      totalDueInPaise:
        dueSummary?.totalDueInPaise ?? 0,

      unpaidPeriods:
        dueSummary?.unpaidPeriods ?? 0,

      byMethod,

      date: today,

      month: today.slice(0, 7),
    },
  });
};