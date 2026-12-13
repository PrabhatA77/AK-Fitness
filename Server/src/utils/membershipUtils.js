import AppError from "./AppError.js";

const DAY_MS = 24 * 60 * 60 * 1000;
const IST_OFFSET_MS = 330 * 60 * 1000;

// =====================================
// DATE UTILITIES
// =====================================

// Beginning of the current day in India
export const startOfTodayIST = (now = new Date()) => {
  const shifted = new Date(
    now.getTime() + IST_OFFSET_MS
  );

  shifted.setUTCHours(0, 0, 0, 0);

  return new Date(
    shifted.getTime() - IST_OFFSET_MS
  );
};

// Add calendar months and handle shorter months
export const addMonthsIST = (date, months) => {
  const shifted = new Date(
    date.getTime() + IST_OFFSET_MS
  );

  const originalDay = shifted.getUTCDate();

  shifted.setUTCDate(1);

  shifted.setUTCMonth(
    shifted.getUTCMonth() + months
  );

  const lastDay = new Date(
    Date.UTC(
      shifted.getUTCFullYear(),
      shifted.getUTCMonth() + 1,
      0
    )
  ).getUTCDate();

  shifted.setUTCDate(
    Math.min(originalDay, lastDay)
  );

  return new Date(
    shifted.getTime() - IST_OFFSET_MS
  );
};

// Determine status of a membership period
export const getMembershipStatus = (
  period,
  now = new Date()
) => {
  const start = new Date(period.startDate);
  const end = new Date(period.endDate);

  if (now < start) {
    return "upcoming";
  }

  if (now >= end) {
    return "expired";
  }

  return "active";
};

// Remaining calendar days until expiry
export const getRemainingDays = (
  endDate,
  now = new Date()
) => {
  const today = startOfTodayIST(now);

  return Math.max(
    0,
    Math.ceil(
      (new Date(endDate) - today) / DAY_MS
    )
  );
};

// =====================================
// VALIDATION UTILITIES
// =====================================

const validateText = (
  value,
  field,
  minLength,
  maxLength
) => {
  if (typeof value !== "string") {
    throw new AppError(
      `${field} must be text`,
      400
    );
  }

  const cleanValue = value.trim();

  if (
    cleanValue.length < minLength ||
    cleanValue.length > maxLength
  ) {
    throw new AppError(
      `${field} must contain ${minLength} to ${maxLength} characters`,
      400
    );
  }

  return cleanValue;
};

const validateInteger = (
  value,
  field,
  min,
  max
) => {
  if (
    !Number.isInteger(value) ||
    value < min ||
    value > max
  ) {
    throw new AppError(
      `${field} must be an integer between ${min} and ${max}`,
      400
    );
  }

  return value;
};

// Validate creation and update requests
export const validatePlan = (
  body,
  partial = false
) => {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw new AppError(
      "Invalid plan information",
      400
    );
  }

  const plan = {};

  if (!partial || body.name !== undefined) {
    plan.name = validateText(
      body.name,
      "Plan name",
      2,
      60
    );

    plan.nameKey = plan.name.toLowerCase();
  }

  if (
    !partial ||
    body.durationMonths !== undefined
  ) {
    plan.durationMonths = validateInteger(
      body.durationMonths,
      "Duration",
      1,
      36
    );
  }

  if (
    !partial ||
    body.priceInPaise !== undefined
  ) {
    plan.priceInPaise = validateInteger(
      body.priceInPaise,
      "Price in paise",
      0,
      100000000
    );
  }

  if (body.description !== undefined) {
    plan.description = validateText(
      body.description,
      "Description",
      0,
      500
    );
  }

  if (body.features !== undefined) {
    if (
      !Array.isArray(body.features) ||
      body.features.length > 10
    ) {
      throw new AppError(
        "A plan can contain up to 10 features",
        400
      );
    }

    plan.features = body.features.map(
      (feature) =>
        validateText(
          feature,
          "Feature",
          1,
          100
        )
    );
  }

  if (body.isActive !== undefined) {
    if (typeof body.isActive !== "boolean") {
      throw new AppError(
        "isActive must be true or false",
        400
      );
    }

    plan.isActive = body.isActive;
  }

  return plan;
};