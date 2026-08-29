// ── Main Express Application ──────────────────────────────────────────────────
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env, isProd } from './config/env';
import { requestLogger } from './middleware/requestLogger';
import { errorHandler } from './middleware/errorHandler';

// Route modules
import authRouter from './modules/auth/auth.router';
import transactionsRouter from './routes/transactions.routes';
import budgetsRouter from './routes/budgets.routes';
import loansRouter from './routes/loans.routes';
import goalsRouter from './routes/goals.routes';
import incomeRouter from './routes/income.routes';
import analyticsRouter from './routes/analytics.routes';
import dashboardRouter from './routes/dashboard.routes';
import financialHealthRouter from './routes/financialHealth.routes';
import scholarshipsRouter from './routes/scholarships.routes';
import affordabilityRouter from './routes/affordability.routes';
import aiRouter from './routes/ai.routes';
import reportsRouter from './routes/reports.routes';

export function createApp() {
  const app = express();

  // ── Security headers (Helmet) ─────────────────────────────────────────────
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
          mediaSrc: ["'none'"],
          frameSrc: ["'none'"],
          upgradeInsecureRequests: isProd ? [] : null,
        },
      },
      crossOriginEmbedderPolicy: false,
      hsts: isProd ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
    })
  );

  // Disable X-Powered-By — don't reveal framework
  app.disable('x-powered-by');

  // ── CORS ──────────────────────────────────────────────────────────────────
  const allowedOrigins = env.ALLOWED_ORIGINS.split(',').map((o) => o.trim());
  app.use(
    cors({
      origin: (origin, callback) => {
        // Allow requests with no origin (e.g. server-to-server, curl in dev)
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        callback(new Error(`CORS: Origin ${origin} not allowed`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      maxAge: 86400,
    })
  );

  // ── Body parsing ──────────────────────────────────────────────────────────
  app.use(express.json({ limit: '100kb' }));        // payload size limit
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));
  app.use(cookieParser());

  // ── Request logging ───────────────────────────────────────────────────────
  app.use(requestLogger);

  // ── General API rate limit ────────────────────────────────────────────────
  app.use(
    '/api/',
    rateLimit({
      windowMs: env.RATE_LIMIT_API_WINDOW_MS,
      max: env.RATE_LIMIT_API_MAX,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        error: { code: 'RATE_LIMITED', message: 'Too many requests. Please slow down.' },
      },
    })
  );

  // ── Health check ──────────────────────────────────────────────────────────
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', version: '1.0.0', env: env.NODE_ENV });
  });

  // ── API v1 routes ─────────────────────────────────────────────────────────
  app.use('/api/v1/auth',             authRouter);
  app.use('/api/v1/transactions',     transactionsRouter);
  app.use('/api/v1/budgets',          budgetsRouter);
  app.use('/api/v1/loans',            loansRouter);
  app.use('/api/v1/goals',            goalsRouter);
  app.use('/api/v1/income',           incomeRouter);
  app.use('/api/v1/analytics',        analyticsRouter);
  app.use('/api/v1/dashboard',        dashboardRouter);
  app.use('/api/v1/financial-health', financialHealthRouter);
  app.use('/api/v1/scholarships',     scholarshipsRouter);
  app.use('/api/v1/affordability',    affordabilityRouter);
  app.use('/api/v1/ai',               aiRouter);
  app.use('/api/v1/reports',          reportsRouter);

  // ── 404 handler ───────────────────────────────────────────────────────────
  app.use((_req, res) => {
    res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found.' } });
  });

  // ── Centralized error handler (must be last) ──────────────────────────────
  app.use(errorHandler);

  return app;
}
