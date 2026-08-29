// ── Centralized AppError class ────────────────────────────────────────────────
// All thrown errors use this shape; the central error handler formats responses.

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}

// ── Factory helpers ───────────────────────────────────────────────────────────
export const Errors = {
  badRequest: (message = 'Bad request', code = 'BAD_REQUEST', details?: unknown) =>
    new AppError(400, code, message, details),
  unauthorized: (message = 'Unauthorized', code = 'UNAUTHORIZED') =>
    new AppError(401, code, message),
  forbidden: (message = 'Forbidden', code = 'FORBIDDEN') =>
    new AppError(403, code, message),
  notFound: (message = 'Not found', code = 'NOT_FOUND') =>
    new AppError(404, code, message),
  conflict: (message = 'Conflict', code = 'CONFLICT') =>
    new AppError(409, code, message),
  tooManyRequests: (message = 'Too many requests', code = 'RATE_LIMITED') =>
    new AppError(429, code, message),
  internal: (message = 'Internal server error', code = 'INTERNAL_ERROR') =>
    new AppError(500, code, message),
};
