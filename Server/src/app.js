import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import env from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import { notFound, errorHandler } from "./middlewares/errorHandler.js";

const app = express();

app.disable("x-powered-by");

// Behind Nginx/Render/etc. the real client IP is in X-Forwarded-For.
// Without this, every user shares the proxy's IP and the rate limiters
// would block everyone together.
if (env.isProd) app.set("trust proxy", 1);

// credentials: true is required for the httpOnly refresh cookie to be sent.
// Origin must be explicit (never "*") when credentials are on.
app.use(
  cors({
    origin: env.clientUrl.split(",").map((url) => url.trim()),
    credentials: true,
  })
);

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.json({ success: true, status: "ok" });
});

app.use("/api/auth", authRoutes);

// Must stay last, in this order
app.use(notFound);
app.use(errorHandler);

export default app;