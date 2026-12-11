import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import { verifyAccessToken } from "../utils/token.js";

// Blocks the request unless a valid access token is sent: "Authorization: Bearer <token>"
export const protect = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new AppError("Please log in to continue", 401);
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw new AppError("Session expired. Please log in again.", 401);
  }

  // Loaded fresh on every request, so disabling a user or changing a role
  // takes effect immediately, even with a 7-day token
  const user = await User.findById(payload.sub);
  if (!user) throw new AppError("Session expired. Please log in again.", 401);
  if (!user.isActive) throw new AppError("Account is disabled", 403);

  req.user = user;
  next();
};

// Use after protect: router.post("/staff", protect, restrictTo("owner"), handler)
export const restrictTo =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new AppError("You do not have permission to do this", 403);
    }
    next();
  };