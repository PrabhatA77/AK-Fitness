import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

const memberSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    memberCode: {
      type: String,
      unique: true,
      immutable: true,
      default: () =>
        `AK-${randomBytes(8).toString("hex").toUpperCase()}`,
    },

    gender: {
      type: String,
      enum: ["male", "female", "other", "unspecified"],
      default: "unspecified",
    },

    dateOfBirth: {
      type: Date,
      default: null,
      validate: {
        validator: (value) =>
          value === null || value <= new Date(),
        message: "Date of birth cannot be in the future",
      },
    },

    address: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },

    height: {
      type: Number,
      min: 30,
      max: 300,
      default: null,
    },

    weight: {
      type: Number,
      min: 5,
      max: 700,
      default: null,
    },

    fitnessGoal: {
      type: String,
      enum: [
        "weight-loss",
        "muscle-gain",
        "strength",
        "general-fitness",
        "endurance",
        "other",
        "unspecified",
      ],
      default: "unspecified",
    },

    emergencyContact: {
      name: {
        type: String,
        trim: true,
        maxlength: 60,
        default: "",
      },

      phone: {
        type: String,
        match: [/^$|^[6-9]\d{9}$/, "Invalid emergency contact number"],
        default: "",
      },

      relation: {
        type: String,
        trim: true,
        maxlength: 40,
        default: "",
      },
    },

    joiningDate: {
      type: Date,
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

memberSchema.index({ joiningDate: -1 });

const Member = mongoose.model("Member", memberSchema);

export default Member;