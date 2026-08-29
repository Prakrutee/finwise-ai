// ── JWT Authentication Middleware ─────────────────────────────────────────────
// Validates Bearer tokens, attaches userId + role to req.user.
// Never trust user-supplied userId / role from the request body.
import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { Errors } from '../errors/AppError';
import type { Role } from '@prisma/client';

export interface JwtPayload {
  sub: string;   // userId
  role: Role;
  type: 'access';
}

// Augment Express Request
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: { userId: string; role: Role };
    }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    next(Errors.unauthorized('No token provided'));
    return;
  }
  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
    if (payload.type !== 'access') {
      next(Errors.unauthorized('Invalid token type'));
      return;
    }
    req.user = { userId: payload.sub, role: payload.role };
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      next(Errors.unauthorized('Token expired', 'TOKEN_EXPIRED'));
    } else {
      next(Errors.unauthorized('Invalid token'));
    }
  }
}

/**
 * Require a specific role. Must be called after `authenticate`.
 */
export function requireRole(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(Errors.forbidden('Insufficient permissions'));
      return;
    }
    next();
  };
}
