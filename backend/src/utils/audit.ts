// ── Audit Logger ──────────────────────────────────────────────────────────────
// Records security-sensitive actions: login, logout, password changes, deletions.
// NEVER logs passwords, tokens, secrets, or OTPs.
import logger from '../config/logger';

export type AuditAction =
  | 'user.register'
  | 'user.login.success'
  | 'user.login.fail'
  | 'user.logout'
  | 'user.password_reset_request'
  | 'user.password_reset_complete'
  | 'user.profile_update'
  | 'resource.create'
  | 'resource.update'
  | 'resource.delete'
  | 'admin.action';

interface AuditEvent {
  action: AuditAction;
  userId?: string;
  resource?: string;
  resourceId?: string;
  result: 'success' | 'failure';
  ip?: string;
  userAgent?: string;
  reason?: string;
}

export function auditLog(event: AuditEvent): void {
  logger.info({ audit: true, ...event }, `AUDIT: ${event.action}`);
}
