// ── Request Logging Middleware ─────────────────────────────────────────────────
// Logs method, url, status, and duration. Never logs Authorization headers.
import type { Request, Response, NextFunction } from 'express';
import logger from '../config/logger';

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
    logger[level]({
      method: req.method,
      url: req.url,
      status: res.statusCode,
      ms,
      ip: req.ip,
    });
  });
  next();
}
