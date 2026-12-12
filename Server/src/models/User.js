import mongoose from "mongoose";

// Accepts "+91 98765 43210", "09876543210", "9876543210" -> "9876543210"
export const normalizePhone = (value) => {
  if (typeof value !== "string") return value;
  const digits = value.replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
};

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      unique: true,
      set: normalizePhone,
      match: [/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"],
    },
    role: {
      type: String,
      enum: ["owner", "staff"],
      default: "staff",
    },
    isActive: { type: Boolean, default: true },
    lastLoginAt: Date,
    // Hashed refresh tokens, one per logged-in device
    refreshTokens: {
      type: [{ tokenHash: String, expiresAt: Date }],
      default: [],
      select: false,
    },
  },
  { timestamps: true }
);

// Database-level guarantee: at most one owner can ever exist
userSchema.index({ role: 1 }, { unique: true, partialFilterExpression: { role: "owner" } });

const User = mongoose.model("User", userSchema);
export default User;