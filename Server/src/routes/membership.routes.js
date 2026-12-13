import { Router } from "express";

import {
  protect,
  restrictTo,
} from "../middlewares/auth.js";

import {
  assignMembership,
  renewMembership,
  getMemberships,
  getMemberMembership,
  getMyMembership,
  getMembershipStats,
} from "../controllers/membership.controller.js";

const router = Router();

router.use(protect);

// =====================================
// PERSONAL MEMBER ROUTES
// =====================================

router.get(
  "/me",
  restrictTo("member"),
  getMyMembership
);

// =====================================
// MANAGEMENT ROUTES
// =====================================

router.get(
  "/stats",
  restrictTo("owner", "staff"),
  getMembershipStats
);

router.get(
  "/",
  restrictTo("owner", "staff"),
  getMemberships
);

router.post(
  "/",
  restrictTo("owner", "staff"),
  assignMembership
);

router.get(
  "/:memberId",
  restrictTo("owner", "staff"),
  getMemberMembership
);

router.post(
  "/:memberId/renew",
  restrictTo("owner", "staff"),
  renewMembership
);

export default router;