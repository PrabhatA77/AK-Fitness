import mongoose from "mongoose";

import User from "../models/User.js";
import Membership from "../models/Membership.js";
import Attendance from "../models/Attendance.js";

import AppError from "../utils/AppError.js";

import {
  getMembershipStatus,
} from "../utils/membershipUtils.js";

import {
  getISTDateKey,
  getMonthStartIST,
  getAttendanceDateRange,
  getDurationMinutes,
  getAttendanceStatus,
} from "../utils/attendanceUtils.js";

const MEMBER_FIELDS = "name phone isActive";

// =====================================
// HELPER FUNCTIONS
// =====================================

const findMember = async (memberId) => {
  if (!mongoose.isObjectIdOrHexString(memberId)) {
    throw new AppError("Invalid member ID", 400);
  }

  const user = await User.findOne({
    _id: memberId,
    role: "member",
  }).select(MEMBER_FIELDS);

  if (!user) {
    throw new AppError("Member not found", 404);
  }

  return user;
};

const formatAttendance = (record, user = record.userId) => ({
  id: record._id.toString(),

  userId:
    (record.userId?._id ?? record.userId)
      ?.toString() ?? null,

  member: user?.name
    ? {
        name: user.name,
        phone: user.phone,
        isActive: user.isActive,
      }
    : null,

  membershipId: record.membershipId.toString(),

  membershipPeriodId:
    record.membershipPeriodId.toString(),

  planName: record.planName,

  attendanceDate: record.attendanceDate,

  checkInAt: record.checkInAt,
  checkOutAt: record.checkOutAt ?? null,

  durationMinutes: getDurationMinutes(
    record.checkInAt,
    record.checkOutAt
  ),

  status: getAttendanceStatus(record),

  checkedInBy: record.checkedInBy.toString(),

  checkedOutBy:
    record.checkedOutBy?.toString() ?? null,

  createdAt: record.createdAt,
});

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// =====================================
// CHECK IN
// =====================================

export const checkIn = async (req, res) => {
  const { memberId } = req.body ?? {};

  const user = await findMember(memberId);

  if (!user.isActive) {
    throw new AppError(
      "This member account is inactive",
      403
    );
  }

  const now = new Date();
  const attendanceDate = getISTDateKey(now);

  // Check whether attendance is already recorded

  const existing = await Attendance.exists({
    userId: user._id,
    attendanceDate,
  });

  if (existing) {
    throw new AppError(
      "Attendance has already been recorded for today",
      409
    );
  }

  // Find the member's membership

  const membership = await Membership.findOne({
    userId: user._id,
  });

  if (!membership) {
    throw new AppError(
      "This member does not have a membership plan",
      403
    );
  }

  // Verify the actual membership period

  const activePeriod = membership.periods.find(
    (period) =>
      getMembershipStatus(period, now) === "active"
  );

  if (!activePeriod) {
    throw new AppError(
      "No active membership. Please renew the membership",
      403
    );
  }

  let attendance;

  try {
    attendance = await Attendance.create({
      userId: user._id,

      membershipId: membership._id,

      membershipPeriodId: activePeriod._id,

      planName: activePeriod.planName,

      attendanceDate,

      checkInAt: now,

      checkedInBy: req.user._id,
    });
  } catch (error) {
    // Database-level duplicate protection

    if (error.code === 11000) {
      throw new AppError(
        "Attendance has already been recorded for today",
        409
      );
    }

    throw error;
  }

  res.status(201).json({
    success: true,
    message: "Member checked in successfully",

    attendance: formatAttendance(
      attendance,
      user
    ),
  });
};

// =====================================
// CHECK OUT
// =====================================

export const checkOut = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new AppError(
      "Invalid attendance ID",
      400
    );
  }

  const now = new Date();

  // Atomic update prevents duplicate check-outs

  const attendance = await Attendance.findOneAndUpdate(
    {
      _id: id,
      checkOutAt: null,
      checkInAt: { $lte: now },
    },
    {
      $set: {
        checkOutAt: now,
        checkedOutBy: req.user._id,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  ).populate("userId", MEMBER_FIELDS);

  if (!attendance) {
    const existing = await Attendance.exists({
      _id: id,
    });

    if (!existing) {
      throw new AppError(
        "Attendance record not found",
        404
      );
    }

    throw new AppError(
      "This attendance record cannot be checked out again",
      409
    );
  }

  res.json({
    success: true,
    message: "Member checked out successfully",

    attendance: formatAttendance(attendance),
  });
};

// =====================================
// SHARED ATTENDANCE HISTORY
// =====================================

const listAttendance = async (
  req,
  res,
  ownUserId = null
) => {
  const today = getISTDateKey();

  const { from, to } = getAttendanceDateRange(
    req.query,

    ownUserId
      ? getMonthStartIST()
      : today,

    today
  );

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

  const query = {
    attendanceDate: {
      $gte: from,
      $lte: to,
    },
  };

  // Members can only access their own records

  if (ownUserId) {
    query.userId = ownUserId;
  } else {
    // Management member filter

    const memberId = req.query.memberId;

    if (memberId !== undefined) {
      if (!mongoose.isObjectIdOrHexString(memberId)) {
        throw new AppError(
          "Invalid member ID",
          400
        );
      }

      query.userId = memberId;
    }

    // Search by member name or phone

    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim().slice(0, 60)
        : "";

    if (search) {
      const regex = new RegExp(
        escapeRegex(search),
        "i"
      );

      const users = await User.find({
        role: "member",

        ...(memberId !== undefined && {
          _id: memberId,
        }),

        $or: [
          { name: regex },
          { phone: regex },
        ],
      })
        .select("_id")
        .lean();

      query.userId = {
        $in: users.map((user) => user._id),
      };
    }
  }

  // Attendance status filter

  const status = req.query.status;

  if (
    status !== undefined &&
    !["all", "checked-in", "checked-out"].includes(status)
  ) {
    throw new AppError(
      "Invalid attendance status",
      400
    );
  }

  if (status === "checked-in") {
    query.checkOutAt = null;
  } else if (status === "checked-out") {
    query.checkOutAt = { $ne: null };
  }

  const [records, total] = await Promise.all([
    Attendance.find(query)
      .populate("userId", MEMBER_FIELDS)
      .sort({
        attendanceDate: -1,
        checkInAt: -1,
        _id: -1,
      })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    Attendance.countDocuments(query),
  ]);

  res.json({
    success: true,

    attendance: records.map(
      (record) => formatAttendance(record)
    ),

    dateRange: {
      from,
      to,
    },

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
// GET GYM ATTENDANCE
// =====================================

export const getAttendance = async (req, res) => {
  await listAttendance(req, res);
};

// =====================================
// GET OWN ATTENDANCE
// =====================================

export const getMyAttendance = async (req, res) => {
  await listAttendance(
    req,
    res,
    req.user._id
  );
};

// =====================================
// MANAGEMENT ATTENDANCE STATISTICS
// =====================================

export const getAttendanceStats = async (req, res) => {
  const now = new Date();

  const today = getISTDateKey(now);
  const monthStart = getMonthStartIST(now);

  const [
    todayCheckIns,
    todayCheckedOut,
    monthCheckIns,
  ] = await Promise.all([
    Attendance.countDocuments({
      attendanceDate: today,
    }),

    Attendance.countDocuments({
      attendanceDate: today,
      checkOutAt: { $ne: null },
    }),

    Attendance.countDocuments({
      attendanceDate: {
        $gte: monthStart,
        $lte: today,
      },
    }),
  ]);

  res.json({
    success: true,

    stats: {
      todayCheckIns,
      todayCheckedOut,

      todayPendingCheckOut: Math.max(
        0,
        todayCheckIns - todayCheckedOut
      ),

      monthCheckIns,

      date: today,
    },
  });
};

// =====================================
// PERSONAL ATTENDANCE STATISTICS
// =====================================

export const getMyAttendanceStats = async (
  req,
  res
) => {
  const userId = req.user._id;

  const now = new Date();

  const today = getISTDateKey(now);
  const monthStart = getMonthStartIST(now);

  const [
    totalCheckIns,
    monthCheckIns,
    completedSessions,
    todayRecord,
  ] = await Promise.all([
    Attendance.countDocuments({
      userId,
    }),

    Attendance.countDocuments({
      userId,
      attendanceDate: {
        $gte: monthStart,
        $lte: today,
      },
    }),

    Attendance.countDocuments({
      userId,
      checkOutAt: { $ne: null },
    }),

    Attendance.findOne({
      userId,
      attendanceDate: today,
    }).lean(),
  ]);

  res.json({
    success: true,

    stats: {
      totalCheckIns,
      monthCheckIns,
      completedSessions,

      todayCheckedIn: Boolean(todayRecord),

      todayAttendance: todayRecord
        ? formatAttendance(todayRecord, req.user)
        : null,
    },
  });
};