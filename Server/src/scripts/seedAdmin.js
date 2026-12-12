import mongoose from "mongoose";
import "../config/env.js"; // loads .env and validates required vars
import connectDB from "../config/db.js";
import User, { normalizePhone } from "../models/User.js";

const PHONE_REGEX = /^[6-9]\d{9}$/;

const name = (process.env.ADMIN_NAME || "").trim();
const phone = normalizePhone(process.env.ADMIN_PHONE || "");
const deactivateOld = process.argv.includes("--deactivate-old");

if (name.length < 2 || name.length > 60) {
  console.error("ADMIN_NAME in .env must be 2 to 60 characters");
  process.exit(1);
}
if (!PHONE_REGEX.test(phone)) {
  console.error("ADMIN_PHONE in .env must be a valid 10-digit mobile number");
  process.exit(1);
}

const run = async () => {
  await connectDB();
  // Make sure the one-owner index exists before relying on it
  await User.init();

  const session = await mongoose.startSession();
  try {
    let outcome;

    // One transaction: demote old owner + promote new owner succeed together,
    // so the gym is never left without an owner (that would reopen signup)
    await session.withTransaction(async () => {
      const currentOwner = await User.findOne({ role: "owner" }).session(session);

      if (currentOwner && currentOwner.phone === phone) {
        outcome = `${phone} is already the owner. Nothing changed.`;
        return;
      }

      if (currentOwner) {
        currentOwner.role = "staff";
        if (deactivateOld) currentOwner.isActive = false;
        // The partial unique index allows only one owner, so demote first
        await currentOwner.save({ session });
      }

      const existing = await User.findOne({ phone }).session(session);
      if (existing) {
        existing.role = "owner";
        existing.isActive = true;
        await existing.save({ session });
      } else {
        await User.create([{ name, phone, role: "owner" }], { session });
      }

      outcome = currentOwner
        ? `Ownership moved from ${currentOwner.phone} to ${phone}. Old owner is now ${
            deactivateOld ? "disabled" : "staff"
          }.`
        : `Owner created: ${name} (${phone}).`;
    });

    console.log(outcome);
  } finally {
    await session.endSession();
    await mongoose.connection.close();
  }
};

run().catch((error) => {
  console.error(`Seed failed: ${error.message}`);
  process.exit(1);
});