
import mongoose from "mongoose";

import User from "../models/User.js";
import Member from "../models/Member.js";

import AppError from "../utils/AppError.js";

import {
  validateMemberAccount,
  validateMemberProfile,
} from "../utils/memberValidation.js";

const USER_FIELDS =
  "name phone role isActive lastLoginAt createdAt";

// Format the member response

const formatMember = (user, profile) => ({
  id: user._id.toString(),

  name: user.name,
  phone: user.phone,
  role: user.role,

  isActive: user.isActive,

  registeredAt: user.createdAt,
  lastLoginAt: user.lastLoginAt ?? null,

  memberCode: profile?.memberCode ?? null,

  gender: profile?.gender ?? "unspecified",
  dateOfBirth: profile?.dateOfBirth ?? null,

  address: profile?.address ?? "",

  height: profile?.height ?? null,
  weight: profile?.weight ?? null,

  fitnessGoal:
    profile?.fitnessGoal ?? "unspecified",

  emergencyContact:
    profile?.emergencyContact ?? null,

  joiningDate: profile?.joiningDate ?? null,

  profileCompleted: Boolean(profile),
});

// Find a member account using its User ID

const findMemberUser = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid member ID", 400);
  }

  const user = await User.findOne({
    _id: id,
    role: "member",
  }).select(USER_FIELDS);

  if (!user) {
    throw new AppError("Member not found", 404);
  }

  return user;
};

// Escape special regex characters

const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ======================================
// GET ALL MEMBERS
// ======================================

export const getMembers = async (req, res) => {
  const page = Math.max(
    1,
    parseInt(req.query.page, 10) || 1
  );

  const limit = Math.min(
    100,
    Math.max(
      1,
      parseInt(req.query.limit, 10) || 10
    )
  );

  const skip = (page - 1) * limit;

  const search =
    typeof req.query.search === "string"
      ? req.query.search.trim().slice(0, 60)
      : "";

  const status = req.query.status;

  const query = {
    role: "member",
  };

  if (status === "active") {
    query.isActive = true;
  } else if (status === "inactive") {
    query.isActive = false;
  }

  if (search) {
    const searchRegex = new RegExp(
      escapeRegex(search),
      "i"
    );

    query.$or = [
      { name: searchRegex },
      { phone: searchRegex },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(query)
      .select(USER_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    User.countDocuments(query),
  ]);

  const userIds = users.map((user) => user._id);

  const profiles = await Member.find({
    userId: { $in: userIds },
  }).lean();

  const profileMap = new Map(
    profiles.map((profile) => [
      profile.userId.toString(),
      profile,
    ])
  );

  const members = users.map((user) =>
    formatMember(
      user,
      profileMap.get(user._id.toString())
    )
  );

  res.json({
    success: true,
    members,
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

// ======================================
// CREATE MEMBER
// ======================================

export const createMember = async (req, res) => {
  const body = req.body ?? {};

  const account = validateMemberAccount(body);

  const profileData = validateMemberProfile(body);

  const existingUser = await User.exists({
    phone: account.phone,
  });

  if (existingUser) {
    throw new AppError(
      "An account with this mobile number already exists",
      409
    );
  }

  const session = await mongoose.startSession();

  let user;
  let profile;

  try {
    await session.withTransaction(async () => {
      [user] = await User.create(
        [
          {
            ...account,
            role: "member",
            isActive: true,
          },
        ],
        { session }
      );

      [profile] = await Member.create(
        [
          {
            ...profileData,
            userId: user._id,
            createdBy: req.user._id,
          },
        ],
        { session }
      );
    });
  } finally {
    await session.endSession();
  }

  res.status(201).json({
    success: true,
    message: "Member created successfully",
    member: formatMember(user, profile),
  });
};

// ======================================
// GET SINGLE MEMBER
// ======================================

export const getMemberById = async (req, res) => {
  const user = await findMemberUser(req.params.id);

  const profile = await Member.findOne({
    userId: user._id,
  });

  res.json({
    success: true,
    member: formatMember(user, profile),
  });
};

// ======================================
// UPDATE MEMBER
// ======================================

export const updateMember = async (req, res) => {
  const body = req.body ?? {};

  const user = await findMemberUser(req.params.id);

  const profileData = validateMemberProfile(body);

  let account = null;

  if (body.phone !== undefined) {
    throw new AppError(
      "Mobile number changes require a separate verification process",
      400
    );
  }

  if (body.name !== undefined) {
    account = validateMemberAccount({
      name: body.name,
      phone: user.phone,
    });
  }

  const session = await mongoose.startSession();

  let profile;

  try {
    await session.withTransaction(async () => {
      if (account) {
        await User.updateOne(
          { _id: user._id, role: "member" },
          { $set: { name: account.name } },
          { session, runValidators: true }
        );
      }

      profile = await Member.findOneAndUpdate(
        { userId: user._id },
        { $set: profileData },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
          session,
        }
      );
    });
  } finally {
    await session.endSession();
  }

  const updatedUser = await findMemberUser(user._id);

  res.json({
    success: true,
    message: "Member updated successfully",
    member: formatMember(updatedUser, profile),
  });
};

// ======================================
// ACTIVATE / DEACTIVATE MEMBER
// ======================================

export const updateMemberStatus = async (req, res) => {
  const { isActive } = req.body ?? {};

  if (typeof isActive !== "boolean") {
    throw new AppError(
      "isActive must be true or false",
      400
    );
  }

  const user = await findMemberUser(req.params.id);

  const updates = {
    isActive,
  };

  // Revoke refresh sessions when disabling an account

  if (!isActive) {
    updates.refreshTokens = [];
  }

  const updatedUser = await User.findOneAndUpdate(
    {
      _id: user._id,
      role: "member",
    },
    {
      $set: updates,
    },
    {
      new: true,
      runValidators: true,
    }
  ).select(USER_FIELDS);

  if (!updatedUser) {
    throw new AppError("Member not found", 404);
  }

  const profile = await Member.findOne({
    userId: updatedUser._id,
  });

  res.json({
    success: true,

    message: isActive
      ? "Member account activated"
      : "Member account deactivated",

    member: formatMember(updatedUser, profile),
  });
};

// ======================================
// MEMBER STATISTICS
// ======================================

export const getMemberStats = async (req, res) => {
  const [totalMembers, activeMembers, inactiveMembers] =
    await Promise.all([
      User.countDocuments({
        role: "member",
      }),

      User.countDocuments({
        role: "member",
        isActive: true,
      }),

      User.countDocuments({
        role: "member",
        isActive: false,
      }),
    ]);

  res.json({
    success: true,
    stats: {
      totalMembers,
      activeMembers,
      inactiveMembers,
    },
  });
};

// ======================================
// GET OWN MEMBER PROFILE
// ======================================

export const getMyProfile = async (req, res) => {
  const profile = await Member.findOne({
    userId: req.user._id,
  });

  res.json({
    success: true,
    member: formatMember(req.user, profile),
  });
};

// ======================================
// UPDATE OWN MEMBER PROFILE
// ======================================

export const updateMyProfile = async (req, res) => {
  const body = req.body ?? {};

  // Members may only edit these personal fields

  const allowedFields = [
    "gender",
    "dateOfBirth",
    "address",
    "height",
    "weight",
    "fitnessGoal",
    "emergencyContact",
  ];

  const allowedData = {};

  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      allowedData[field] = body[field];
    }
  }

  const profileData =
    validateMemberProfile(allowedData);

  const profile = await Member.findOneAndUpdate(
    {
      userId: req.user._id,
    },
    {
      $set: profileData,
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  );

  res.json({
    success: true,
    message: "Profile updated successfully",
    member: formatMember(req.user, profile),
  });
};
