
import mongoose from "mongoose";

import User from "../models/User.js";
import Membership from "../models/Membership.js";
import MembershipPlan from "../models/MembershipPlan.js";
import {
  getPaymentSummary,
} from "../utils/paymentUtils.js";

import AppError from "../utils/AppError.js";

import {
  startOfTodayIST,
  addMonthsIST,
  getMembershipStatus,
  getRemainingDays,
} from "../utils/membershipUtils.js";

// =====================================
// HELPER FUNCTIONS
// =====================================

const findMember = async (
  id,
  requireActive = false
) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new AppError("Invalid member ID", 400);
  }

  const user = await User.findOne({
    _id: id,
    role: "member",
  }).select("name phone isActive");

  if (!user) {
    throw new AppError("Member not found", 404);
  }

  if (requireActive && !user.isActive) {
    throw new AppError(
      "This member account is inactive",
      400
    );
  }

  return user;
};

const findActivePlan = async (id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new AppError("Invalid plan ID", 400);
  }

  const plan = await MembershipPlan.findOne({
    _id: id,
    isActive: true,
  });

  if (!plan) {
    throw new AppError(
      "Membership plan is unavailable",
      404
    );
  }

  return plan;
};

// Create a new membership period
const createPeriod = (
  plan,
  startDate,
  assignedBy
) => ({
  planId: plan._id,
  planName: plan.name,
  durationMonths: plan.durationMonths,
  priceInPaise: plan.priceInPaise,

  startDate,

  endDate: addMonthsIST(
    startDate,
    plan.durationMonths
  ),

  assignedBy,
});

// Format membership period
const formatPeriod = (period, now) => {
  const status = getMembershipStatus(
    period,
    now
  );

  return {
    id: period._id.toString(),

    planId: period.planId.toString(),
    planName: period.planName,

    durationMonths: period.durationMonths,

    ...getPaymentSummary(period),

price: period.priceInPaise / 100,

    startDate: period.startDate,
    endDate: period.endDate,

    status,

    remainingDays:
      status === "active"
        ? getRemainingDays(period.endDate, now)
        : null,

    createdAt: period.createdAt,
  };
};

// Format complete membership response
const formatMembership = (
  membership,
  user,
  includeHistory = true
) => {
  if (!membership) return null;

  const now = new Date();

  const periods = membership.periods.map(
    (period) => formatPeriod(period, now)
  );

  const currentPeriod = periods.find(
    (period) => period.status === "active"
  ) ?? null;

  const upcomingPeriod = periods.find(
    (period) => period.status === "upcoming"
  ) ?? null;

  const latestPeriod = periods.at(-1) ?? null;

  const status = currentPeriod
    ? "active"
    : upcomingPeriod
      ? "upcoming"
      : latestPeriod
        ? "expired"
        : "none";

  return {
    id: membership._id.toString(),

    userId: user._id.toString(),

    member: {
      name: user.name,
      phone: user.phone,
      isActive: user.isActive,
    },

    status,

    currentPeriod,
    upcomingPeriod,
    latestPeriod,

    ...(includeHistory && {
      history: [...periods].reverse(),
    }),

    createdAt: membership.createdAt,
    updatedAt: membership.updatedAt,
  };
};

// =====================================
// ASSIGN FIRST MEMBERSHIP
// =====================================

export const assignMembership = async (
  req,
  res
) => {
  const { memberId, planId } = req.body ?? {};

  const user = await findMember(
    memberId,
    true
  );

  const existing = await Membership.exists({
    userId: user._id,
  });

  if (existing) {
    throw new AppError(
      "This member already has membership history. Use renewal instead.",
      409
    );
  }

  const plan = await findActivePlan(planId);

  const startDate = startOfTodayIST();

  const period = createPeriod(
    plan,
    startDate,
    req.user._id
  );

  const membership = await Membership.create({
    userId: user._id,
    periods: [period],
  });

  res.status(201).json({
    success: true,
    message: "Membership assigned successfully",

    membership: formatMembership(
      membership,
      user
    ),
  });
};

// =====================================
// RENEW MEMBERSHIP
// =====================================

export const renewMembership = async (
  req,
  res
) => {
  const { memberId } = req.params;

  const {
    planId,
    expectedPeriodId,
  } = req.body ?? {};

  const user = await findMember(
    memberId,
    true
  );

  const membership = await Membership.findOne({
    userId: user._id,
  });

  if (!membership) {
    throw new AppError(
      "Assign a membership before renewing",
      404
    );
  }

  const latestPeriod = membership.periods.at(-1);

  // Prevent repeated submissions and stale renewals
  if (
    !latestPeriod ||
    !mongoose.isObjectIdOrHexString(expectedPeriodId) ||
    latestPeriod._id.toString() !== expectedPeriodId
  ) {
    throw new AppError(
      "Membership has changed. Refresh and try again.",
      409
    );
  }

  const now = new Date();

  const hasUpcoming = membership.periods.some(
    (period) =>
      getMembershipStatus(period, now) === "upcoming"
  );

  if (hasUpcoming) {
    throw new AppError(
      "An upcoming renewal already exists",
      409
    );
  }

  const plan = await findActivePlan(planId);

  // Active membership: extend from existing expiry
  // Expired membership: start from today
  const startDate =
    latestPeriod.endDate > now
      ? latestPeriod.endDate
      : startOfTodayIST(now);

  const period = createPeriod(
    plan,
    startDate,
    req.user._id
  );

  membership.periods.push(period);

  try {
    await membership.save();
  } catch (error) {
    if (error.name === "VersionError") {
      throw new AppError(
        "Membership was updated by another request. Refresh and try again.",
        409
      );
    }

    throw error;
  }

  res.json({
    success: true,
    message: "Membership renewed successfully",

    membership: formatMembership(
      membership,
      user
    ),
  });
};

// =====================================
// GET ALL MEMBERSHIPS
// =====================================

export const getMemberships = async (
  req,
  res
) => {
  const page = Math.min(
    10000,
    Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    )
  );

  const limit = Math.min(
    100,
    Math.max(
      1,
      parseInt(req.query.limit, 10) || 10
    )
  );

  const query = {};
  const now = new Date();

  // Filter by specific member if provided
  if (req.query.memberId !== undefined) {
    if (
      !mongoose.isObjectIdOrHexString(
        req.query.memberId
      )
    ) {
      throw new AppError(
        "Invalid member ID",
        400
      );
    }

    query.userId = req.query.memberId;
  }

  // Filter by membership status
  if (req.query.status === "active") {
    query.periods = {
      $elemMatch: {
        startDate: { $lte: now },
        endDate: { $gt: now },
      },
    };
  } else if (req.query.status === "expired") {
    query.periods = {
      $not: {
        $elemMatch: {
          endDate: { $gt: now },
        },
      },
    };
  } else if (req.query.status === "upcoming") {
    query.periods = {
      $elemMatch: {
        startDate: { $gt: now },
      },
    };
  }

  const [memberships, total] =
    await Promise.all([
      Membership.find(query)
        .populate(
          "userId",
          "name phone isActive"
        )
        .sort({ updatedAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Membership.countDocuments(query),
    ]);

  const results = memberships
    .filter((membership) => membership.userId)
    .map((membership) =>
      formatMembership(
        membership,
        membership.userId,
        false
      )
    );

  res.json({
    success: true,

    memberships: results,

    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),

      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  });
};

// =====================================
// GET MEMBERSHIP BY MEMBER ID
// =====================================

export const getMemberMembership = async (
  req,
  res
) => {
  const user = await findMember(
    req.params.memberId
  );

  const membership = await Membership.findOne({
    userId: user._id,
  });

  res.json({
    success: true,

    membership: formatMembership(
      membership,
      user
    ),
  });
};

// =====================================
// GET PERSONAL MEMBERSHIP
// =====================================

export const getMyMembership = async (
  req,
  res
) => {
  const membership = await Membership.findOne({
    userId: req.user._id,
  });

  res.json({
    success: true,

    membership: formatMembership(
      membership,
      req.user
    ),
  });
};

// =====================================
// GET MEMBERSHIP STATISTICS
// =====================================

export const getMembershipStats = async (
  req,
  res
) => {
  const now = new Date();

  const [
    totalMemberships,
    activeMemberships,
    expiredMemberships,
    upcomingRenewals,
  ] = await Promise.all([
    Membership.countDocuments(),

    Membership.countDocuments({
      periods: {
        $elemMatch: {
          startDate: { $lte: now },
          endDate: { $gt: now },
        },
      },
    }),

    Membership.countDocuments({
      periods: {
        $not: {
          $elemMatch: {
            endDate: { $gt: now },
          },
        },
      },
    }),

    Membership.countDocuments({
      periods: {
        $elemMatch: {
          startDate: { $gt: now },
        },
      },
    }),
  ]);

  res.json({
    success: true,

    stats: {
      totalMemberships,
      activeMemberships,
      expiredMemberships,
      upcomingRenewals,
    },
  });
};
