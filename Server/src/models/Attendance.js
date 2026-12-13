import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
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

    planName: {
      type: String,
      required: true,
      immutable: true,
    },

    // Calendar date in IST: YYYY-MM-DD
    attendanceDate: {
      type: String,
      required: true,
      immutable: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },

    checkInAt: {
      type: Date,
      required: true,
      immutable: true,
    },

    checkOutAt: {
      type: Date,
      default: null,
    },

    checkedInBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    checkedOutBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate daily attendance
attendanceSchema.index(
  {
    userId: 1,
    attendanceDate: 1,
  },
  {
    unique: true,
  }
);

// Optimize attendance history queries
attendanceSchema.index({
  attendanceDate: -1,
  checkInAt: -1,
  _id: -1,
});

const Attendance = mongoose.model(
  "Attendance",
  attendanceSchema
);

export default Attendance;