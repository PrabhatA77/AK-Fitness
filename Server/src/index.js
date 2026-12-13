import env from "./config/env.js";
import connectDB from "./config/db.js";
import app from "./app.js";
import mongoose from "mongoose";
import User from "./models/User.js";
import Otp from "./models/Otp.js";
import Member from "./models/Member.js";
import MembershipPlan from "./models/MembershipPlan.js";
import Membership from "./models/Membership.js";
import Attendance from "./models/Attendance.js";
import Payment from "./models/Payment.js";

const SHUTDOWN_TIMEOUT_MS = 10000;

const start = async () => {
  await connectDB();

  // Wait until indexes exist before accepting requests: the unique phone,
  // the one-owner rule and the OTP auto-expiry all depend on them.
  await Promise.all([
  User.init(),
  Otp.init(),
  Member.init(),
  MembershipPlan.init(),
  Membership.init(),
  Attendance.init(),
  Payment.init(),
]);

  const server = app.listen(env.port, () => {
    console.log(`Server running on port ${env.port} (${env.isProd ? "production" : "development"})`);
  });

  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`${signal} received, shutting down...`);

    // Hard exit if something hangs (e.g. a stuck connection)
    setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT_MS).unref();

    // Stop accepting new requests, let running ones finish, then close the DB
    server.close(async () => {
      await mongoose.connection.close();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
};

// A rejected promise nobody caught means unknown state: log it and restart clean
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
  process.exit(1);
});

start().catch((error) => {
  console.error(`Failed to start server: ${error.message}`);
  process.exit(1);
});