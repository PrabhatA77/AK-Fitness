import mongoose from "mongoose";

const membershipPlanSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60,
    },

    nameKey: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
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
      max: 100000000,
      validate: Number.isInteger,
    },

    features: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: 100,
        },
      ],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

membershipPlanSchema.index({
  isActive: 1,
  durationMonths: 1,
});

const MembershipPlan = mongoose.model(
  "MembershipPlan",
  membershipPlanSchema
);

export default MembershipPlan;