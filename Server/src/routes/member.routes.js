import { Router } from "express";

import {
  protect,
  restrictTo,
} from "../middlewares/auth.js";

import {
  getMembers,
  createMember,
  getMemberById,
  updateMember,
  updateMemberStatus,
  getMemberStats,
  getMyProfile,
  updateMyProfile,
} from "../controllers/member.controller.js";

const router = Router();

// All member endpoints require authentication

router.use(protect);

// ======================================
// PERSONAL MEMBER ROUTES
// ======================================

router.get(
  "/me",
  restrictTo("member"),
  getMyProfile
);

router.patch(
  "/me",
  restrictTo("member"),
  updateMyProfile
);

// ======================================
// MANAGEMENT ROUTES
// ======================================

router.get(
  "/stats",
  restrictTo("owner", "staff"),
  getMemberStats
);

router.get(
  "/",
  restrictTo("owner", "staff"),
  getMembers
);

router.post(
  "/",
  restrictTo("owner", "staff"),
  createMember
);

router.get(
  "/:id",
  restrictTo("owner", "staff"),
  getMemberById
);

router.patch(
  "/:id",
  restrictTo("owner", "staff"),
  updateMember
);

// Only owner can activate/deactivate accounts

router.patch(
  "/:id/status",
  restrictTo("owner"),
  updateMemberStatus
);

export default router;