import { Router } from "express";

import {
  protect,
  restrictTo,
} from "../middlewares/auth.js";

import {
  getPlans,
  createPlan,
  updatePlan,
  updatePlanStatus,
} from "../controllers/membershipPlan.controller.js";

const router = Router();

router.use(protect);

// All authenticated roles can view available plans
router.get(
  "/",
  restrictTo("owner", "staff", "member"),
  getPlans
);

// Only owner can manage plans
router.post(
  "/",
  restrictTo("owner"),
  createPlan
);

router.patch(
  "/:id",
  restrictTo("owner"),
  updatePlan
);

router.patch(
  "/:id/status",
  restrictTo("owner"),
  updatePlanStatus
);

export default router;