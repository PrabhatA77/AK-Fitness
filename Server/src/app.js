import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import env from "./config/env.js";

import authRoutes from "./routes/auth.routes.js";
import memberRoutes from "./routes/member.routes.js";
import membershipPlanRoutes from "./routes/membershipPlan.routes.js";
import membershipRoutes from "./routes/membership.routes.js";
import attendanceRoutes from "./routes/attendance.routes.js";
import paymentRoutes from "./routes/payment.routes.js";

import {
  notFound,
  errorHandler,
} from "./middlewares/errorHandler.js";

const app = express();

app.disable("x-powered-by");

if (env.isProd) {
  app.set("trust proxy", 1);
}

// CORS configuration

app.use(
  cors({
    origin: env.clientUrl
      .split(",")
      .map((url) => url.trim()),

    credentials: true,
  })
);

// Middleware

app.use(express.json({ limit: "100kb" }));

app.use(cookieParser());

app.use("/api", (req, res, next) => {
  res.setHeader("Cache-Control", "private, no-store");
  next();
});

// Health check

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "ok",
  });
});

// Authentication

app.use("/api/auth", authRoutes);

// Member management

app.use("/api/members", memberRoutes);

// Membership plans

app.use(
  "/api/membership-plans",
  membershipPlanRoutes
);

// Membership management

app.use(
  "/api/memberships",
  membershipRoutes
);

// Attendance management

app.use(
  "/api/attendance",
  attendanceRoutes
);

// Payment management

app.use(
  "/api/payments",
  paymentRoutes
);

// Error handling must remain last

app.use(notFound);

app.use(errorHandler);

export default app;