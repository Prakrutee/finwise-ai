// ── Auth Router ───────────────────────────────────────────────────────────────
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authController } from './auth.controller';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { env } from '../../config/env';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from './auth.schemas';

const router = Router();

// Strict rate limit on all auth endpoints
const authLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_AUTH_WINDOW_MS,
  max: env.RATE_LIMIT_AUTH_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { code: 'RATE_LIMITED', message: 'Too many attempts. Please try again later.' } },
  skipSuccessfulRequests: false,
});

router.post('/register', authLimiter, validate(registerSchema), authController.register);
router.post('/login',    authLimiter, validate(loginSchema),    authController.login);
router.post('/logout',   authenticate,                          authController.logout);
router.post('/logout-all', authenticate,                        authController.logoutAll);
router.post('/refresh',                                         authController.refresh);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), authController.forgotPassword);
router.post('/reset-password',  authLimiter, validate(resetPasswordSchema),  authController.resetPassword);
router.get ('/me',      authenticate,                           authController.getMe);
router.patch('/me',     authenticate, validate(updateProfileSchema), authController.updateProfile);

export default router;
