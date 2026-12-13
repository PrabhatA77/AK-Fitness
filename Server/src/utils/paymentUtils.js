import mongoose from "mongoose";

import AppError from "./AppError.js";

export const PAYMENT_METHODS = [
  "cash",
  "upi",
  "card",
  "bank-transfer",
];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// Validate MongoDB IDs

export const validateObjectId = (
  value,
  field = "ID"
) => {
  if (
    typeof value !== "string" ||
    !mongoose.isObjectIdOrHexString(value)
  ) {
    throw new AppError(`Invalid ${field}`, 400);
  }

  return value.toLowerCase();
};

// Validate payment request

export const validatePayment = (body) => {
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    throw new AppError("Invalid payment data", 400);
  }

  const memberId = validateObjectId(
    body.memberId,
    "member ID"
  );

  const membershipPeriodId = validateObjectId(
    body.membershipPeriodId,
    "membership period ID"
  );

  if (
    !Number.isSafeInteger(body.amountInPaise) ||
    body.amountInPaise <= 0 ||
    body.amountInPaise > 100000000
  ) {
    throw new AppError(
      "Enter a valid positive payment amount in paise",
      400
    );
  }

  if (!PAYMENT_METHODS.includes(body.method)) {
    throw new AppError(
      "Invalid payment method",
      400
    );
  }

  if (
    typeof body.requestId !== "string" ||
    !UUID_REGEX.test(body.requestId)
  ) {
    throw new AppError(
      "A valid unique payment request ID is required",
      400
    );
  }

  const reference =
    body.transactionReference ?? "";

  if (
    typeof reference !== "string" ||
    reference.trim().length > 100
  ) {
    throw new AppError(
      "Invalid transaction reference",
      400
    );
  }

  if (
    body.method !== "cash" &&
    !reference.trim()
  ) {
    throw new AppError(
      "Transaction reference is required for non-cash payments",
      400
    );
  }

  return {
    memberId,
    membershipPeriodId,
    amountInPaise: body.amountInPaise,
    method: body.method,
    requestId: body.requestId.toLowerCase(),
    transactionReference: reference.trim(),
  };
};

// Calculate payment status

export const getPaymentStatus = (
  priceInPaise,
  paidInPaise = 0
) => {
  if (paidInPaise >= priceInPaise) {
    return "paid";
  }

  if (paidInPaise > 0) {
    return "partial";
  }

  return "unpaid";
};

// Get membership payment summary

export const getPaymentSummary = (period) => {
  const priceInPaise = period.priceInPaise;

  const paidInPaise =
    period.paidInPaise ?? 0;

  const dueInPaise = Math.max(
    0,
    priceInPaise - paidInPaise
  );

  return {
    priceInPaise,
    paidInPaise,
    dueInPaise,

    paymentStatus: getPaymentStatus(
      priceInPaise,
      paidInPaise
    ),
  };
};

// Pagination

export const getPagination = (query) => {
  const page = Math.min(
    10000,
    Math.max(
      1,
      parseInt(query.page, 10) || 1
    )
  );

  const limit = Math.min(
    100,
    Math.max(
      1,
      parseInt(query.limit, 10) || 10
    )
  );

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

export const formatPagination = (
  page,
  limit,
  total
) => ({
  page,
  limit,
  total,

  totalPages: Math.ceil(total / limit),

  hasNextPage: page * limit < total,

  hasPreviousPage: page > 1,
});

// Escape special characters in searches

export const escapeRegex = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");