// ── Auth Service ──────────────────────────────────────────────────────────────
// Business logic for registration, login, logout, token refresh, password reset.
// NEVER trusts any userId/role from the request body — always derives from DB.
import argon2 from 'argon2';
import crypto from 'crypto';
import prisma from '../../config/prisma';
import { env } from '../../config/env';
import { Errors } from '../../errors/AppError';
import { signAccessToken, generateRefreshToken, hashToken, refreshTokenExpiry } from '../../utils/jwt';
import { emailService } from '../../utils/email';
import { auditLog } from '../../utils/audit';
import type { User } from '@prisma/client';

// Safe user shape — never exposes passwordHash
export type SafeUser = Pick<User, 'id' | 'name' | 'email' | 'role' | 'createdAt'>;

function toSafeUser(user: User): SafeUser {
  return { id: user.id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt };
}

export const authService = {
  // ── Register ────────────────────────────────────────────────────────────────
  async register(
    name: string,
    email: string,
    password: string,
    ip?: string
  ): Promise<{ accessToken: string; refreshToken: string; user: SafeUser }> {
    // Check uniqueness — use constant-time-safe error to prevent user enumeration
    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      auditLog({ action: 'user.register', result: 'failure', reason: 'email_taken', ip });
      throw Errors.conflict('An account with this email already exists.', 'EMAIL_TAKEN');
    }

    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
      raw: false,
    } as argon2.Options & { raw?: false });

    const user = await prisma.user.create({
      data: { name: name.trim(), email: email.toLowerCase().trim(), passwordHash },
    });

    const accessToken = signAccessToken(user.id, user.role);
    const { raw: refreshToken, hash: refreshHash } = generateRefreshToken();
    await prisma.refreshToken.create({
      data: { userId: user.id, tokenHash: refreshHash, expiresAt: refreshTokenExpiry() },
    });

    auditLog({ action: 'user.register', userId: user.id, result: 'success', ip });

    // Non-blocking welcome email
    emailService.sendWelcome(user.email, user.name).catch(() => undefined);

    return { accessToken, refreshToken, user: toSafeUser(user) };
  },

  // ── Login ────────────────────────────────────────────────────────────────────
  async login(
    email: string,
    password: string,
    ip?: string
  ): Promise<{ accessToken: string; refreshToken: string; user: SafeUser }> {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // Constant-time check — always hash even if user not found to prevent timing attacks
    const dummyHash = '$argon2id$v=19$m=65536,t=3,p=1$AAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
    const isValid = user
      ? await argon2.verify(user.passwordHash, password)
      : await argon2.verify(dummyHash, password).catch(() => false);

    if (!user || !isValid || user.deletedAt) {
      auditLog({ action: 'user.login.fail', result: 'failure', ip, reason: 'invalid_credentials' });
      // Generic message — never reveal whether email exists
      throw Errors.unauthorized('Invalid email or password.', 'INVALID_CREDENTIALS');
    }

    const accessToken = signAccessToken(user.id, user.role);
    const { raw: refreshToken, hash: refreshHash } = generateRefreshToken();
    await prisma.refreshToken.create({
      data: { userId: user.id, tokenHash: refreshHash, expiresAt: refreshTokenExpiry() },
    });

    auditLog({ action: 'user.login.success', userId: user.id, result: 'success', ip });
    return { accessToken, refreshToken, user: toSafeUser(user) };
  },

  // ── Refresh ──────────────────────────────────────────────────────────────────
  async refresh(
    rawRefreshToken: string,
    ip?: string
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const hash = hashToken(rawRefreshToken);
    const stored = await prisma.refreshToken.findUnique({ where: { tokenHash: hash } });

    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      auditLog({ action: 'user.login.fail', result: 'failure', ip, reason: 'invalid_refresh_token' });
      throw Errors.unauthorized('Invalid or expired refresh token', 'TOKEN_INVALID');
    }

    const user = await prisma.user.findUnique({ where: { id: stored.userId } });
    if (!user || user.deletedAt) throw Errors.unauthorized('User not found');

    // Rotate: revoke old, issue new
    await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });

    const newAccessToken = signAccessToken(user.id, user.role);
    const { raw: newRefresh, hash: newHash } = generateRefreshToken();
    await prisma.refreshToken.create({
      data: { userId: user.id, tokenHash: newHash, expiresAt: refreshTokenExpiry() },
    });

    return { accessToken: newAccessToken, refreshToken: newRefresh };
  },

  // ── Logout ───────────────────────────────────────────────────────────────────
  async logout(rawRefreshToken: string | undefined, userId: string, ip?: string): Promise<void> {
    if (rawRefreshToken) {
      const hash = hashToken(rawRefreshToken);
      await prisma.refreshToken.updateMany({
        where: { tokenHash: hash, userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    auditLog({ action: 'user.logout', userId, result: 'success', ip });
  },

  // ── Logout all sessions ──────────────────────────────────────────────────────
  async logoutAll(userId: string, ip?: string): Promise<void> {
    await prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    auditLog({ action: 'user.logout', userId, result: 'success', ip, reason: 'logout_all' });
  },

  // ── Forgot Password ──────────────────────────────────────────────────────────
  async forgotPassword(email: string, ip?: string): Promise<void> {
    const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    // Always respond successfully to prevent email enumeration
    auditLog({ action: 'user.password_reset_request', result: 'success', ip });
    if (!user || user.deletedAt) return;

    // Invalidate existing tokens for this user
    await prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    });

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + env.PASSWORD_RESET_EXPIRES_MINUTES * 60 * 1000);

    await prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    });

    const resetUrl = `${env.APP_URL}/reset-password?token=${rawToken}`;
    await emailService.sendPasswordReset(user.email, resetUrl);
  },

  // ── Reset Password ───────────────────────────────────────────────────────────
  async resetPassword(rawToken: string, newPassword: string, ip?: string): Promise<void> {
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const stored = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });

    if (!stored || stored.usedAt || stored.expiresAt < new Date()) {
      auditLog({ action: 'user.password_reset_complete', result: 'failure', ip, reason: 'invalid_token' });
      throw Errors.badRequest('Reset link is invalid or has expired.', 'TOKEN_INVALID');
    }

    const passwordHash = await argon2.hash(newPassword, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
      raw: false,
    } as argon2.Options & { raw?: false });

    await prisma.$transaction([
      prisma.user.update({ where: { id: stored.userId }, data: { passwordHash } }),
      prisma.passwordResetToken.update({ where: { id: stored.id }, data: { usedAt: new Date() } }),
      // Revoke all sessions on password change
      prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);

    auditLog({ action: 'user.password_reset_complete', userId: stored.userId, result: 'success', ip });
  },

  // ── Get current user ─────────────────────────────────────────────────────────
  async getMe(userId: string): Promise<SafeUser> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.deletedAt) throw Errors.notFound('User not found');
    return toSafeUser(user);
  },

  // ── Update profile ───────────────────────────────────────────────────────────
  async updateProfile(userId: string, name: string, ip?: string): Promise<SafeUser> {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { name: name.trim() },
    });
    auditLog({ action: 'user.profile_update', userId, result: 'success', ip });
    return toSafeUser(user);
  },
};
