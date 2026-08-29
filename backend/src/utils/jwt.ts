// ── JWT Token Utilities ───────────────────────────────────────────────────────
import jwt, { type SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import { env } from '../config/env';
import type { Role } from '@prisma/client';
import type { JwtPayload } from '../middleware/auth';

/**
 * Issue a short-lived access token (15 min by default).
 * Sub = userId, role is from the database — never trusts client input.
 */
export function signAccessToken(userId: string, role: Role): string {
  const payload: JwtPayload = { sub: userId, role, type: 'access' };
  const opts: SignOptions = {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions['expiresIn'],
    issuer: 'finwise-api',
    audience: 'finwise-frontend',
  };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, opts);
}

/**
 * Issue a refresh token (opaque random string).
 * The raw token is returned to be set in an HttpOnly cookie.
 * Only the hash is stored in the database.
 */
export function generateRefreshToken(): { raw: string; hash: string } {
  const raw = crypto.randomBytes(64).toString('hex');
  const hash = crypto.createHash('sha256').update(raw).digest('hex');
  return { raw, hash };
}

/**
 * Hash a token for safe storage. Use SHA-256 for comparison only.
 * Not a secret hash — just a lookup mechanism to avoid storing raw tokens.
 */
export function hashToken(raw: string): string {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

/** Expire date helper for refresh tokens */
export function refreshTokenExpiry(): Date {
  const d = new Date();
  d.setDate(d.getDate() + env.JWT_REFRESH_EXPIRES_DAYS);
  return d;
}
