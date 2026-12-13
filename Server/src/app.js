import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import env from "./config/env.js";

import authRoutes from "./routes/auth.routes.js";
import memberRoutes from "./routes/member.routes.js";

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

// Health check

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    status: "ok",
  });
});

// API routes

app.use("/api/auth", authRoutes);

app.use("/api/members", memberRoutes);

// Error handling must remain last

app.use(notFound);

app.use(errorHandler);

export default app;