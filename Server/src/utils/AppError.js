class AppError extends Error {
  constructor(message, status = 500, extra = {}) {
    super(message);
    this.status = status;
    Object.assign(this, extra); // e.g. { retryAfter: 42 }
  }
}

export default AppError;