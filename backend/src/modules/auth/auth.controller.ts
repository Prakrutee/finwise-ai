// ── Auth Controller ───────────────────────────────────────────────────────────
import type { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';
import { env, isProd } from '../../config/env';

const REFRESH_COOKIE = 'finwise_refresh';

function setCookieRefresh(res: Response, token: string): void {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    maxAge: env.JWT_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000,
    path: '/api/v1/auth',
  });
}

function clearCookieRefresh(res: Response): void {
  res.clearCookie(REFRESH_COOKIE, { path: '/api/v1/auth' });
}

export const authController = {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, email, password } = req.body as { name: string; email: string; password: string };
      const result = await authService.register(name, email, password, req.ip);
      setCookieRefresh(res, result.refreshToken);
      res.status(201).json({ success: true, data: { accessToken: result.accessToken, user: result.user } });
    } catch (err) { next(err); }
  },

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body as { email: string; password: string };
      const result = await authService.login(email, password, req.ip);
      setCookieRefresh(res, result.refreshToken);
      res.json({ success: true, data: { accessToken: result.accessToken, user: result.user } });
    } catch (err) { next(err); }
  },

  async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const rawRefresh = req.cookies?.[REFRESH_COOKIE] as string | undefined;
      await authService.logout(rawRefresh, req.user!.userId, req.ip);
      clearCookieRefresh(res);
      res.json({ success: true });
    } catch (err) { next(err); }
  },

  async logoutAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await authService.logoutAll(req.user!.userId, req.ip);
      clearCookieRefresh(res);
      res.json({ success: true });
    } catch (err) { next(err); }
  },

  async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const rawRefresh = req.cookies?.[REFRESH_COOKIE] as string | undefined;
      if (!rawRefresh) {
        res.status(401).json({ success: false, error: { code: 'NO_REFRESH_TOKEN', message: 'No refresh token.' } });
        return;
      }
      const result = await authService.refresh(rawRefresh, req.ip);
      setCookieRefresh(res, result.refreshToken);
      res.json({ success: true, data: { accessToken: result.accessToken } });
    } catch (err) { next(err); }
  },

  async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body as { email: string };
      await authService.forgotPassword(email, req.ip);
      // Always return 200 — never reveal if email exists
      res.json({ success: true, message: 'If an account with this email exists, a reset link has been sent.' });
    } catch (err) { next(err); }
  },

  async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token, password } = req.body as { token: string; password: string };
      await authService.resetPassword(token, password, req.ip);
      res.json({ success: true, message: 'Password reset successfully. Please log in.' });
    } catch (err) { next(err); }
  },

  async getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await authService.getMe(req.user!.userId);
      res.json({ success: true, data: { user } });
    } catch (err) { next(err); }
  },

  async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name } = req.body as { name: string };
      const user = await authService.updateProfile(req.user!.userId, name, req.ip);
      res.json({ success: true, data: { user } });
    } catch (err) { next(err); }
  },
};
