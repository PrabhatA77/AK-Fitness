import mongoose from "mongoose";

const membershipPeriodSchema = new mongoose.Schema(
  {
    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MembershipPlan",
      required: true,
    },

    planName: {
      type: String,
      required: true,
    },

    durationMonths: {
      type: Number,
      required: true,
      min: 1,
      max: 36,
      validate: Number.isInteger,
    },

    priceInPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },

    // Total amount received for this period
    paidInPaise: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const membershipSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    periods: {
      type: [membershipPeriodSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

membershipSchema.index({
  "periods.endDate": 1,
});

const Membership = mongoose.model(
  "Membership",
  membershipSchema
);

export default Membership;