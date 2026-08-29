// ── Structured Logger (Pino) ──────────────────────────────────────────────────
import pino from 'pino';
import { env, isDev } from './env';

const logger = pino(
  {
    level: env.LOG_LEVEL,
    // Never log sensitive fields, even if accidentally passed
    redact: {
      paths: [
        'password',
        'passwordHash',
        'token',
        'refreshToken',
        'accessToken',
        'authorization',
        'cookie',
        '*.password',
        '*.token',
        '*.secret',
        '*.apiKey',
        'req.headers.authorization',
        'req.headers.cookie',
      ],
      censor: '[REDACTED]',
    },
  },
  isDev
    ? pino.transport({
        target: 'pino-pretty',
        options: { colorize: true, translateTime: 'SYS:standard', ignore: 'pid,hostname' },
      })
    : undefined
);

export default logger;
