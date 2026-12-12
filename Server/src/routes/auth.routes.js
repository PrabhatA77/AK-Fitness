import { Router } from "express";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { protect } from "../middlewares/auth.js";
import { normalizePhone } from "../models/User.js";
import {
  requestSignupOtp,
  requestLoginOtp,
  verifySignup,
  verifyLogin,
  refresh,
  logout,
  me,
} from "../controllers/auth.controller.js";

const router = Router();

// Same JSON shape as errorHandler, so the client handles every error the same way
const makeLimiter = (options) =>
  rateLimit({
    standardHeaders: true, // sends Retry-After and RateLimit headers
    legacyHeaders: false,
    ...options,
    message: {
      success: false,
      message: options.message || "Too many requests. Please try again later.",
    },
  });

// Per IP: stops one device from hammering the OTP endpoints
const otpIpLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many OTP requests. Please try again in a few minutes.",
});

// Per phone: stops SMS-bombing one victim from many IPs. One instance is
// shared by signup and login, so both routes count against the same phone.
const otpPhoneLimiter = makeLimiter({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  keyGenerator: (req) => {
    const phone = normalizePhone(req.body?.phone);
    return typeof phone === "string" && phone
      ? `phone:${phone}`
      : ipKeyGenerator(req.ip);
  },
  message: "Too many OTP requests for this number. Please try again later.",
});

// Per IP: the 5-attempt cap per OTP already exists, this only limits volume
const verifyLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: "Too many attempts. Please try again in a few minutes.",
});

const sessionLimiter = makeLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 60,
});

router.post("/signup/request-otp", otpIpLimiter, otpPhoneLimiter, requestSignupOtp);
router.post("/signup/verify", verifyLimiter, verifySignup);

router.post("/login/request-otp", otpIpLimiter, otpPhoneLimiter, requestLoginOtp);
router.post("/login/verify", verifyLimiter, verifyLogin);

router.post("/refresh", sessionLimiter, refresh);
router.post("/logout", sessionLimiter, logout);
router.get("/me", protect, me);

export default router;