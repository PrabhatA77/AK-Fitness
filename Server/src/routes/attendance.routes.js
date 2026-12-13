import { Router } from "express";

import {
  protect,
  restrictTo,
} from "../middlewares/auth.js";

import {
  checkIn,
  checkOut,
  getAttendance,
  getMyAttendance,
  getAttendanceStats,
  getMyAttendanceStats,
} from "../controllers/attendance.controller.js";

const router = Router();

// Authentication required for all routes

router.use(protect);

// =====================================
// PERSONAL MEMBER ROUTES
// =====================================

router.get(
  "/me/stats",
  restrictTo("member"),
  getMyAttendanceStats
);

router.get(
  "/me",
  restrictTo("member"),
  getMyAttendance
);

// =====================================
// MANAGEMENT ROUTES
// =====================================

router.get(
  "/stats",
  restrictTo("owner", "staff"),
  getAttendanceStats
);

router.get(
  "/",
  restrictTo("owner", "staff"),
  getAttendance
);

router.post(
  "/check-in",
  restrictTo("owner", "staff"),
  checkIn
);

router.patch(
  "/:id/check-out",
  restrictTo("owner", "staff"),
  checkOut
);

export default router;