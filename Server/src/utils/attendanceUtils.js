import AppError from "./AppError.js";

import {
  startOfTodayIST,
} from "./membershipUtils.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 330 * 60 * 1000;

// =====================================
// DATE UTILITIES
// =====================================

// Convert a timestamp to YYYY-MM-DD in IST

export const getISTDateKey = (date = new Date()) => {
  return new Date(
    date.getTime() + IST_OFFSET_MS
  )
    .toISOString()
    .slice(0, 10);
};

// Get the first calendar day of the current month

export const getMonthStartIST = (date = new Date()) => {
  return `${getISTDateKey(date).slice(0, 7)}-01`;
};

// Validate a calendar date

export const validateDateKey = (
  value,
  field = "Date"
) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    throw new AppError(
      `${field} must use YYYY-MM-DD format`,
      400
    );
  }

  const date = new Date(
    `${value}T00:00:00+05:30`
  );

  if (
    Number.isNaN(date.getTime()) ||
    getISTDateKey(date) !== value
  ) {
    throw new AppError(
      `Invalid ${field.toLowerCase()}`,
      400
    );
  }

  return value;
};

// Validate an inclusive date range

export const getAttendanceDateRange = (
  query = {},
  defaultFrom,
  defaultTo
) => {
  const today = getISTDateKey(
    startOfTodayIST()
  );

  const from = validateDateKey(
    query.from ??
      query.to ??
      defaultFrom ??
      today,
    "Start date"
  );

  const to = validateDateKey(
    query.to ??
      query.from ??
      defaultTo ??
      today,
    "End date"
  );

  if (from > to) {
    throw new AppError(
      "Start date cannot be after end date",
      400
    );
  }

  const start = new Date(
    `${from}T00:00:00+05:30`
  );

  const end = new Date(
    `${to}T00:00:00+05:30`
  );

  const totalDays =
    (end - start) / DAY_MS + 1;

  if (totalDays > 366) {
    throw new AppError(
      "Attendance date range cannot exceed 366 days",
      400
    );
  }

  return { from, to };
};

// =====================================
// SESSION UTILITIES
// =====================================

export const getDurationMinutes = (
  checkInAt,
  checkOutAt
) => {
  if (!checkInAt || !checkOutAt) {
    return null;
  }

  const duration =
    new Date(checkOutAt) -
    new Date(checkInAt);

  if (
    !Number.isFinite(duration) ||
    duration < 0
  ) {
    return null;
  }

  return Math.floor(duration / 60000);
};

export const getAttendanceStatus = (record) => {
  return record.checkOutAt
    ? "checked-out"
    : "checked-in";
};