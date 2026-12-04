import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    phone: { type: String, required: true },
    purpose: { type: String, enum: ["login", "signup"], required: true },
    // Only used for signup: the name is held here until the OTP is verified
    name: { type: String, trim: true, maxlength: 60 },
    codeHash: { type: String, required: true },
    attempts: { type: Number, default: 0 },
    lastSentAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

// One active OTP per phone + purpose. Resending replaces the old one.
otpSchema.index({ phone: 1, purpose: 1 }, { unique: true });

// MongoDB deletes the document automatically once expiresAt has passed
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Otp = mongoose.model("Otp", otpSchema);
export default Otp;