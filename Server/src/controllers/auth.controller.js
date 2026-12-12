import User from "../models/User.js";
import { requestOtp, verifyOtp } from "../services/otp.service.js";
import {
  REFRESH_COOKIE,
  issueTokens,
  rotateRefreshToken,
  revokeRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
} from "../utils/token.js";
import AppError from "../utils/AppError.js";
import { normalizePhone } from "../models/User.js";

const PHONE_REGEX = /^[6-9]\d{9}$/;
const OTP_TTL_SECONDS = 300; // keep in sync with OTP_TTL_MS in otp.service.js

// Only these fields ever leave the server
const publicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  phone: user.phone,
  role: user.role,
});

const ownerExists = async () => Boolean(await User.exists({ role: "owner" }));

const signupClosed = () =>
  new AppError("Signup is closed. Ask the owner to add you as staff.", 403);

// Shared by verifyLogin / verifySignup / refresh
const sendSession = (res, user, tokens, status = 200) => {
  setRefreshCookie(res, tokens.refreshToken);
  return res.status(status).json({
    success: true,
    user: publicUser(user),
    accessToken: tokens.accessToken,
  });
};

// ---------- Signup (open only until the first owner exists) ----------

export const requestSignupOtp = async (req, res) => {
  const { phone, name } = req.body ?? {};

  const cleanName = typeof name === "string" ? name.trim() : "";
  if (cleanName.length < 2 || cleanName.length > 60) {
    throw new AppError("Name must be 2 to 60 characters", 400);
  }

  // Checked before sending, so no SMS is wasted once signup is closed
  if (await ownerExists()) throw signupClosed();

  const result = await requestOtp({ phone, purpose: "signup", name: cleanName });
  res.json({ success: true, message: "OTP sent", ...result });
};

export const verifySignup = async (req, res) => {
  const { phone, code } = req.body ?? {};

  if (await ownerExists()) throw signupClosed();

  // Consumes the OTP; the record carries the name saved at request time
  const record = await verifyOtp({ phone, purpose: "signup", code });

  let user;
  try {
    user = await User.create({
      name: record.name,
      phone: record.phone,
      role: "owner",
    });
  } catch (error) {
    if (error.code === 11000) {
      // Phone clash, or another signup became owner a moment before this one
      throw error.keyPattern?.phone
        ? new AppError("This number is already registered. Please log in.", 409)
        : signupClosed();
    }
    throw error;
  }

  user.lastLoginAt = new Date();
  await user.save();

  const tokens = await issueTokens(user);
  sendSession(res, user, tokens, 201);
};

// ---------- Login ----------

export const requestLoginOtp = async (req, res) => {
  const phone = normalizePhone(req.body?.phone);
  if (!PHONE_REGEX.test(phone)) {
    throw new AppError("Enter a valid 10-digit mobile number", 400);
  }

  const user = await User.findOne({ phone });

  // Same reply for unknown or disabled numbers, so nobody can probe which
  // phones are registered. No SMS is sent in that case.
  if (!user || !user.isActive) {
    return res.json({
      success: true,
      message: "OTP sent",
      expiresInSeconds: OTP_TTL_SECONDS,
    });
  }

  const result = await requestOtp({ phone, purpose: "login" });
  res.json({ success: true, message: "OTP sent", ...result });
};

export const verifyLogin = async (req, res) => {
  const { phone, code } = req.body ?? {};

  const record = await verifyOtp({ phone, purpose: "login", code });

  const user = await User.findOne({ phone: record.phone });
  if (!user) throw new AppError("Invalid or expired OTP", 400);
  if (!user.isActive) throw new AppError("Account is disabled", 403);

  user.lastLoginAt = new Date();
  await user.save();

  const tokens = await issueTokens(user);
  sendSession(res, user, tokens);
};

// ---------- Session ----------

export const refresh = async (req, res) => {
  const token = req.cookies?.[REFRESH_COOKIE];
  if (!token) throw new AppError("Please log in to continue", 401);

  try {
    const { user, ...tokens } = await rotateRefreshToken(token);
    sendSession(res, user, tokens);
  } catch (error) {
    // Bad or reused token: drop the cookie so the browser stops sending it
    clearRefreshCookie(res);
    throw error;
  }
};

export const logout = async (req, res) => {
  await revokeRefreshToken(req.cookies?.[REFRESH_COOKIE]);
  clearRefreshCookie(res);
  res.json({ success: true, message: "Logged out" });
};

// Route must use `protect` first, which sets req.user
export const me = async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
};