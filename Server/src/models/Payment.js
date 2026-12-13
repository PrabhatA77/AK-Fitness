import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    membershipId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Membership",
      required: true,
      immutable: true,
    },

    membershipPeriodId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      immutable: true,
    },

    receiptNumber: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
    },

    // Prevent duplicate payment submissions
    requestId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
    },

    // Preserve member details at payment time
    memberName: {
      type: String,
      required: true,
      immutable: true,
    },

    memberPhone: {
      type: String,
      required: true,
      immutable: true,
    },

    planName: {
      type: String,
      required: true,
      immutable: true,
    },

    planPriceInPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
      immutable: true,
    },

    amountInPaise: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
      immutable: true,
    },

    paidBeforeInPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
      immutable: true,
    },

    paidAfterInPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
      immutable: true,
    },

    balanceAfterInPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
      immutable: true,
    },

    method: {
      type: String,
      enum: ["cash", "upi", "card", "bank-transfer"],
      required: true,
      immutable: true,
    },

    transactionReference: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
      immutable: true,
    },

    paidAt: {
      type: Date,
      required: true,
      immutable: true,
    },

    // Calendar date in IST
    paymentDate: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
      immutable: true,
    },

    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },
  },
  {
    timestamps: true,
  }
);

paymentSchema.index({
  userId: 1,
  paidAt: -1,
});

paymentSchema.index({
  membershipPeriodId: 1,
  paidAt: -1,
});

paymentSchema.index({
  paymentDate: -1,
  paidAt: -1,
  _id: -1,
});

const Payment = mongoose.model(
  "Payment",
  paymentSchema
);

export default Payment;