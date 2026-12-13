import mongoose from "mongoose";

import MembershipPlan from "../models/MembershipPlan.js";
import AppError from "../utils/AppError.js";

import {
  validatePlan,
} from "../utils/membershipUtils.js";

const formatPlan = (plan) => ({
  id: plan._id.toString(),
  name: plan.name,
  description: plan.description,
  durationMonths: plan.durationMonths,
  priceInPaise: plan.priceInPaise,
  price: plan.priceInPaise / 100,
  features: plan.features,
  isActive: plan.isActive,
  createdAt: plan.createdAt,
  updatedAt: plan.updatedAt,
});

// =====================================
// GET ALL PLANS
// =====================================

export const getPlans = async (req, res) => {
  const query = {};

  // Only owners can view disabled plans
  if (
    req.user.role !== "owner" ||
    req.query.active === "true"
  ) {
    query.isActive = true;
  }

  const plans = await MembershipPlan.find(query)
    .sort({ durationMonths: 1, priceInPaise: 1 })
    .lean();

  res.json({
    success: true,
    plans: plans.map(formatPlan),
  });
};

// =====================================
// CREATE PLAN
// =====================================

export const createPlan = async (req, res) => {
  const planData = validatePlan(req.body);

  const existing = await MembershipPlan.exists({
    nameKey: planData.nameKey,
  });

  if (existing) {
    throw new AppError(
      "A plan with this name already exists",
      409
    );
  }

  const plan = await MembershipPlan.create({
    ...planData,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Membership plan created",
    plan: formatPlan(plan),
  });
};

// =====================================
// UPDATE PLAN
// =====================================

export const updatePlan = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new AppError("Invalid plan ID", 400);
  }

  const updates = validatePlan(
    req.body,
    true
  );

  if (!Object.keys(updates).length) {
    throw new AppError(
      "No valid changes provided",
      400
    );
  }

  const plan =
    await MembershipPlan.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

  if (!plan) {
    throw new AppError(
      "Membership plan not found",
      404
    );
  }

  res.json({
    success: true,
    message: "Membership plan updated",
    plan: formatPlan(plan),
  });
};

// =====================================
// ACTIVATE / DEACTIVATE PLAN
// =====================================

export const updatePlanStatus = async (
  req,
  res
) => {
  const { id } = req.params;
  const { isActive } = req.body ?? {};

  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new AppError("Invalid plan ID", 400);
  }

  if (typeof isActive !== "boolean") {
    throw new AppError(
      "isActive must be true or false",
      400
    );
  }

  const plan =
    await MembershipPlan.findByIdAndUpdate(
      id,
      { $set: { isActive } },
      { new: true, runValidators: true }
    );

  if (!plan) {
    throw new AppError(
      "Membership plan not found",
      404
    );
  }

  res.json({
    success: true,
    message: isActive
      ? "Membership plan activated"
      : "Membership plan deactivated",
    plan: formatPlan(plan),
  });
};