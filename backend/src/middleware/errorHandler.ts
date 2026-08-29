// ── Central Error Handler Middleware ──────────────────────────────────────────
import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/AppError';
import logger from '../config/logger';
import { isProd } from '../config/env';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

/**
 * Production-safe error response — never exposes stack traces, SQL, or
 * internal details to the client.
 */
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  // 1. Zod validation errors → 400
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: err.errors.map((e) => ({ path: e.path.join('.'), message: e.message })),
      },
    });
    return;
  }

  // 2. Our own AppError
  if (err instanceof AppError) {
    if (err.statusCode >= 500) {
      logger.error({ err, method: req.method, url: req.url }, 'AppError 5xx');
    }
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        ...(err.details && !isProd ? { details: err.details } : {}),
      },
    });
    return;
  }

  // 3. Prisma known errors — never leak SQL to client
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    logger.error({ code: err.code, meta: err.meta }, 'Prisma known error');
    if (err.code === 'P2002') {
      res.status(409).json({ success: false, error: { code: 'CONFLICT', message: 'A record with this value already exists.' } });
      return;
    }
    if (err.code === 'P2025') {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Record not found.' } });
      return;
    }
    res.status(400).json({ success: false, error: { code: 'DATABASE_ERROR', message: 'Database constraint error.' } });
    return;
  }

  // 4. Generic / unexpected errors — log full error, return opaque message
  logger.error({ err, method: req.method, url: req.url }, 'Unhandled error');
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: isProd ? 'An unexpected error occurred.' : (err as Error).message,
    },
  });
};
