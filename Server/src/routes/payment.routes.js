import { Router } from "express";

import {
  protect,
  restrictTo,
} from "../middlewares/auth.js";

import {
  recordPayment,
  getPayments,
  getMyPayments,
  getPaymentById,
  getDues,
  getMyDues,
  getPaymentStats,
} from "../controllers/payment.controller.js";

const router = Router();

// Authentication required for every payment route

router.use(protect);

// ======================================
// PERSONAL MEMBER ROUTES
// ======================================

router.get(
  "/me/dues",
  restrictTo("member"),
  getMyDues
);

router.get(
  "/me",
  restrictTo("member"),
  getMyPayments
);

// ======================================
// OWNER-ONLY FINANCIAL STATISTICS
// ======================================

router.get(
  "/stats",
  restrictTo("owner"),
  getPaymentStats
);

// ======================================
// MANAGEMENT ROUTES
// ======================================

router.get(
  "/dues",
  restrictTo("owner", "staff"),
  getDues
);

router.get(
  "/",
  restrictTo("owner", "staff"),
  getPayments
);

router.post(
  "/",
  restrictTo("owner", "staff"),
  recordPayment
);

// ======================================
// PAYMENT RECEIPT
// ======================================

router.get(
  "/:id",
  restrictTo("owner", "staff", "member"),
  getPaymentById
);

export default router;