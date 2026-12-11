import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import env from "../config/env.js";
import User from "../models/User.js";
import AppError from "./AppError.js";

export const REFRESH_COOKIE = "ak_refresh";
const MAX_SESSIONS = 5; // devices logged in at once; the oldest is dropped
const DAY_MS = 24 * 60 * 60 * 1000;

const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const signAccessToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role }, env.jwtSecret, {
    expiresIn: env.accessExpires,
    algorithm: "HS256",
  });

export const verifyAccessToken = (token) =>
  jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });

const signRefreshToken = (user) =>
  jwt.sign(
    { sub: user._id.toString(), jti: crypto.randomUUID() },
    env.jwtRefreshSecret,
    { expiresIn: `${env.refreshDays}d`, algorithm: "HS256" }
  );

const verifyRefreshToken = (token) =>
  jwt.verify(token, env.jwtRefreshSecret, { algorithms: ["HS256"] });

const storeRefreshToken = async (userId, token) => {
  const expiresAt = new Date(Date.now() + env.refreshDays * DAY_MS);

  // Two updates because MongoDB can't $pull and $push the same field at once
  await User.updateOne(
    { _id: userId },
    { $pull: { refreshTokens: { expiresAt: { $lte: new Date() } } } }
  );
  await User.updateOne(
    { _id: userId },
    {
      $push: {
        refreshTokens: {
          $each: [{ tokenHash: hashToken(token), expiresAt }],
          $slice: -MAX_SESSIONS,
        },
      },
    }
  );
};

// Used after a successful OTP login/signup
export const issueTokens = async (user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await storeRefreshToken(user._id, refreshToken);
  return { accessToken, refreshToken };
};

// Each refresh token works once. Using it swaps it for a new pair.
export const rotateRefreshToken = async (token) => {
  const expired = () => new AppError("Session expired. Please log in again.", 401);

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw expired();
  }

  const tokenHash = hashToken(token);
  const user = await User.findOneAndUpdate(
    { _id: payload.sub, "refreshTokens.tokenHash": tokenHash },
    { $pull: { refreshTokens: { tokenHash } } },
    { returnDocument: "after" }
  );

  if (!user) {
    // Valid signature but not stored: already used or revoked, so it may be
    // stolen. End every session for this user.
    await User.updateOne({ _id: payload.sub }, { $set: { refreshTokens: [] } });
    throw expired();
  }

  if (!user.isActive) throw new AppError("Account is disabled", 403);

  const tokens = await issueTokens(user);
  return { user, ...tokens };
};

// Logout from this device only
export const revokeRefreshToken = async (token) => {
  if (!token) return;
  const tokenHash = hashToken(token);
  await User.updateOne(
    { "refreshTokens.tokenHash": tokenHash },
    { $pull: { refreshTokens: { tokenHash } } }
  );
};

// httpOnly cookie: JavaScript on the page can never read the refresh token
const cookieOptions = {
  httpOnly: true,
  secure: env.isProd,
  sameSite: "lax",
  path: "/api/auth",
};

export const setRefreshCookie = (res, token) =>
  res.cookie(REFRESH_COOKIE, token, {
    ...cookieOptions,
    maxAge: env.refreshDays * DAY_MS,
  });

export const clearRefreshCookie = (res) =>
  res.clearCookie(REFRESH_COOKIE, cookieOptions);