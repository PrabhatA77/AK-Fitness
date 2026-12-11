import env from "../config/env.js";
import AppError from "../utils/AppError.js";

// Runs when no route matched
export const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

// Must keep all four arguments, or Express won't treat it as an error handler
export const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message;
  let errors;

  if (err.name === "ValidationError" && err.errors) {
    status = 400;
    errors = Object.values(err.errors).map((e) => e.message);
    message = errors[0];
  } else if (err.code === 11000) {
    status = 409;
    message = "This record already exists";
  } else if (err.name === "CastError") {
    status = 400;
    message = "Invalid ID";
  } else if (err.name === "TokenExpiredError" || err.name === "JsonWebTokenError") {
    status = 401;
    message = "Session expired. Please log in again.";
  } else if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON in request body";
  } else if (err.type === "entity.too.large") {
    status = 413;
    message = "Request body is too large";
  }

  // Unexpected errors: log everything, but never leak details in production
  const unexpected = !(err instanceof AppError) && status === 500;
  if (unexpected) {
    console.error(err);
    if (env.isProd) message = "Something went wrong. Please try again.";
  }

  if (err.retryAfter) res.set("Retry-After", String(err.retryAfter));

  res.status(status).json({
    success: false,
    message,
    ...(errors && { errors }),
    ...(err.retryAfter && { retryAfter: err.retryAfter }),
    ...(!env.isProd && unexpected && { stack: err.stack }),
  });
};