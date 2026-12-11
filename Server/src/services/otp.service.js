import crypto from "node:crypto";
import env from "../config/env.js";
import Otp from "../models/Otp.js";
import { normalizePhone } from "../models/User.js";
import { sendSms } from "../utils/sms.js";
import AppError from "../utils/AppError.js";

const OTP_TTL_MS = 5 * 60 * 1000; // code valid for 5 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds between sends
const MAX_ATTEMPTS = 5;
const PHONE_REGEX = /^[6-9]\d{9}$/;

const generateCode = () => crypto.randomInt(100000, 1000000).toString();

// HMAC binds the code to this phone + purpose, so a hash can't be reused elsewhere
const hashCode = (phone, purpose, code) =>
  crypto
    .createHmac("sha256", env.jwtSecret)
    .update(`${phone}:${purpose}:${code}`)
    .digest("hex");

const safeEqual = (a, b) => {
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
};

export const requestOtp = async ({ phone, purpose, name }) => {
  const cleanPhone = normalizePhone(phone);
  if (!PHONE_REGEX.test(cleanPhone)) {
    throw new AppError("Enter a valid 10-digit mobile number", 400);
  }

  const code = generateCode();
  const now = new Date();
  const cutoff = new Date(now.getTime() - RESEND_COOLDOWN_MS);

  try {
    // Atomic cooldown: the filter only matches if the last send is old enough.
    // If an OTP was sent too recently, no match -> upsert tries to insert ->
    // duplicate key error (unique index on phone + purpose).
    await Otp.findOneAndUpdate(
      { phone: cleanPhone, purpose, lastSentAt: { $lte: cutoff } },
      {
        $set: {
          codeHash: hashCode(cleanPhone, purpose, code),
          name: purpose === "signup" ? name : undefined,
          attempts: 0,
          lastSentAt: now,
          expiresAt: new Date(now.getTime() + OTP_TTL_MS),
        },
      },
      { upsert: true, returnDocument: "after" }
    );
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError("Please wait before requesting another OTP", 429, {
        retryAfter: Math.ceil(RESEND_COOLDOWN_MS / 1000),
      });
    }
    throw error;
  }

  try {
    await sendSms(
      cleanPhone,
      `${code} is your AK Fitness OTP. Valid for 5 minutes. Do not share it with anyone.`
    );
  } catch (error) {
    // Remove the unsent OTP so the user can retry without waiting
    await Otp.deleteOne({ phone: cleanPhone, purpose });
    throw error;
  }

  return { expiresInSeconds: OTP_TTL_MS / 1000 };
};

// Returns the OTP record (it holds `name` for signup) and consumes it
export const verifyOtp = async ({ phone, purpose, code }) => {
  const cleanPhone = normalizePhone(phone);
  const invalid = () => new AppError("Invalid or expired OTP", 400);

  if (!PHONE_REGEX.test(cleanPhone) || !/^\d{6}$/.test(String(code))) {
    throw invalid();
  }

  // Count the attempt before comparing, so parallel guesses can't beat the limit
  const record = await Otp.findOneAndUpdate(
    {
      phone: cleanPhone,
      purpose,
      attempts: { $lt: MAX_ATTEMPTS },
      expiresAt: { $gt: new Date() },
    },
    { $inc: { attempts: 1 } },
    { returnDocument: "after" }
  );

  if (!record) {
    // Either no OTP, expired, or attempts used up. Burn any used-up OTP.
    await Otp.deleteOne({ phone: cleanPhone, purpose, attempts: { $gte: MAX_ATTEMPTS } });
    throw invalid();
  }

  const expected = hashCode(cleanPhone, purpose, String(code));
  if (!safeEqual(record.codeHash, expected)) {
    throw invalid();
  }

  // Single use: only one request can delete the record and succeed
  const consumed = await Otp.findOneAndDelete({ _id: record._id });
  if (!consumed) throw invalid();

  return consumed;
};