// ── Email Service ─────────────────────────────────────────────────────────────
// Sends transactional emails via Nodemailer.
// Falls back to console log in development when SMTP is not configured.
import nodemailer from 'nodemailer';
import { env, isDev } from '../config/env';
import logger from '../config/logger';

const transport = (() => {
  if (!env.EMAIL_HOST) {
    // Dev fallback: log to console instead of sending
    return null;
  }
  return nodemailer.createTransport({
    host: env.EMAIL_HOST,
    port: env.EMAIL_PORT,
    secure: env.EMAIL_SECURE,
    auth: { user: env.EMAIL_USER, pass: env.EMAIL_PASS },
  });
})();

async function send(to: string, subject: string, html: string): Promise<void> {
  if (!transport) {
    // Development: just log the email content
    logger.info({ to, subject }, 'Email (dev — not sent, SMTP not configured)');
    if (isDev) {
      logger.debug({ html }, 'Email content');
    }
    return;
  }
  await transport.sendMail({ from: env.EMAIL_FROM, to, subject, html });
}

export const emailService = {
  async sendPasswordReset(to: string, resetUrl: string): Promise<void> {
    const html = `
      <p>Hello,</p>
      <p>You requested a password reset for your FinWise AI account.</p>
      <p>
        <a href="${resetUrl}" style="background:#A25524;color:#fff;padding:10px 20px;text-decoration:none;border-radius:6px;display:inline-block;">
          Reset Password
        </a>
      </p>
      <p>This link expires in ${env.PASSWORD_RESET_EXPIRES_MINUTES} minutes. If you did not request this, ignore this email.</p>
      <p>— FinWise AI Team</p>
    `;
    await send(to, 'Reset your FinWise AI password', html);
  },

  async sendWelcome(to: string, name: string): Promise<void> {
    const html = `
      <p>Hi ${name},</p>
      <p>Welcome to FinWise AI — your AI-powered financial copilot.</p>
      <p>You can now log in and start tracking your finances.</p>
      <p>— FinWise AI Team</p>
    `;
    await send(to, 'Welcome to FinWise AI', html);
  },
};
