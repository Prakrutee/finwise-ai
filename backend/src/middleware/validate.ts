// ── Validation Middleware Helper ──────────────────────────────────────────────
// Parses and validates request body / query / params with a Zod schema.
// Throws a structured AppError on failure.
import type { Request, Response, NextFunction } from 'express';
import type { ZodSchema } from 'zod';
import { Errors } from '../errors/AppError';

export type RequestPart = 'body' | 'query' | 'params';

export function validate(schema: ZodSchema, part: RequestPart = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      next(Errors.badRequest('Validation failed', 'VALIDATION_ERROR', result.error.errors));
      return;
    }
    // Replace with coerced/cleaned data
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (req as any)[part] = result.data;
    next();
  };
}
