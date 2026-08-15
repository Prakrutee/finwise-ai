// ── Shared UI components ──────────────────────────────────────────────────────
import React from 'react';
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/utils/helpers';

// ── Modal ─────────────────────────────────────────────────────────────────────
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

export function Modal({ open, onClose, title, children, size = 'md' }: ModalProps) {
  if (!open) return null;
  const sizeClass = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }[size];
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div className={cn(
        'relative rounded-2xl shadow-modal w-full',
        'bg-white dark:bg-[#0A4D4D] border border-[#EDE8E3] dark:border-[#0D5F5F]',
        sizeClass,
      )}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EDE8E3] dark:border-white/10">
          <h2 id="modal-title" className="text-sm font-semibold text-[#063737] dark:text-[#E8C9CF]">
            {title}
          </h2>
          <button onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-[#F8F4F0] dark:hover:bg-white/10 transition-colors"
            aria-label="Close">
            <X className="w-4 h-4 text-[#9E9E9E] dark:text-white/40" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ── Alert ─────────────────────────────────────────────────────────────────────
type AlertVariant = 'info' | 'success' | 'warning' | 'error';

const ALERT_STYLES: Record<AlertVariant, { container: string; dark: string; icon: React.ReactNode }> = {
  info:    { container: 'bg-[#E8C9CF]/30 border-[#E8C9CF] text-[#A25524]', dark: 'dark:bg-[#A25524]/10 dark:border-[#A25524]/30 dark:text-[#E8C9CF]', icon: <Info className="w-4 h-4" /> },
  success: { container: 'bg-[#808000]/10 border-[#808000]/30 text-[#566600]', dark: 'dark:bg-[#808000]/20 dark:text-[#B0B800]', icon: <CheckCircle className="w-4 h-4" /> },
  warning: { container: 'bg-amber-50 border-amber-200 text-amber-800', dark: 'dark:bg-amber-900/20 dark:text-amber-300', icon: <AlertTriangle className="w-4 h-4" /> },
  error:   { container: 'bg-red-50 border-red-200 text-red-700', dark: 'dark:bg-red-900/20 dark:text-red-300', icon: <AlertCircle className="w-4 h-4" /> },
};

interface AlertProps {
  variant?: AlertVariant;
  children: React.ReactNode;
  className?: string;
}

export function Alert({ variant = 'info', children, className }: AlertProps) {
  const { container, dark, icon } = ALERT_STYLES[variant];
  return (
    <div role="alert" className={cn('flex items-start gap-2.5 border rounded-xl p-3 text-sm', container, dark, className)}>
      <span className="flex-shrink-0 mt-0.5">{icon}</span>
      <span>{children}</span>
    </div>
  );
}

// ── EmptyState ────────────────────────────────────────────────────────────────
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon && <div className="text-[#E8C9CF] mb-4 opacity-80">{icon}</div>}
      <h3 className="text-base font-semibold text-[#063737] dark:text-[#E8C9CF] mb-1">{title}</h3>
      {description && <p className="text-sm text-[#9E9E9E] dark:text-[#6B8080] max-w-sm mb-5">{description}</p>}
      {action}
    </div>
  );
}

// ── LoadingState ──────────────────────────────────────────────────────────────
export function LoadingState({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div className="w-8 h-8 border-[3px] border-[#E8C9CF] border-t-[#A25524] rounded-full animate-spin" />
      <p className="text-sm text-[#9E9E9E] dark:text-[#6B8080]">{message}</p>
    </div>
  );
}

// ── ErrorState ────────────────────────────────────────────────────────────────
interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = 'Something went wrong. Please try again.', onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
      <div className="w-12 h-12 rounded-full bg-[#E8C9CF]/30 flex items-center justify-center">
        <AlertCircle className="w-6 h-6 text-[#A25524]" aria-hidden />
      </div>
      <div>
        <p className="text-sm font-semibold text-[#063737] dark:text-[#E8C9CF] mb-1">Unable to load data</p>
        <p className="text-sm text-[#9E9E9E] dark:text-[#6B8080] max-w-xs">{message}</p>
      </div>
      {onRetry && <button onClick={onRetry} className="btn-secondary text-sm">Try again</button>}
    </div>
  );
}

// ── ConfirmationDialog ────────────────────────────────────────────────────────
interface ConfirmationDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
}

export function ConfirmationDialog({
  open, onConfirm, onCancel, title, description, confirmLabel = 'Confirm', danger,
}: ConfirmationDialogProps) {
  return (
    <Modal open={open} onClose={onCancel} title={title} size="sm">
      <p className="text-sm text-[#5C5C5C] dark:text-[#A0B0B0] mb-6">{description}</p>
      <div className="flex justify-end gap-3">
        <button onClick={onCancel} className="btn-secondary text-sm">Cancel</button>
        <button onClick={onConfirm}
          className={cn('btn-primary text-sm', danger && 'bg-red-600 hover:bg-red-700')}>
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

// ── BudgetProgress ────────────────────────────────────────────────────────────
import type { BudgetStatus } from '@/types/budget';
import { formatINR } from '@/utils/helpers';

const STATUS_STYLES: Record<BudgetStatus, { bar: string; label: string; pill: string }> = {
  normal:     { bar: 'bg-[#808000]',  label: 'On track',   pill: 'bg-[#808000]/15 text-[#566600] dark:text-[#A0A800]' },
  near_limit: { bar: 'bg-amber-500',  label: 'Near limit', pill: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' },
  exceeded:   { bar: 'bg-red-500',    label: 'Exceeded',   pill: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300' },
};

interface BudgetProgressProps {
  label: string;
  spent: number;
  budget: number;
  status: BudgetStatus;
}

export function BudgetProgress({ label, spent, budget, status }: BudgetProgressProps) {
  const pct = Math.min(100, Math.round((spent / budget) * 100));
  const { bar, label: statusLabel, pill } = STATUS_STYLES[status];

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-[#1A1A1A] dark:text-[#F0EEEC]">{label}</span>
        <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', pill)}>
          {statusLabel}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 h-1.5 bg-[#EDE8E3] dark:bg-white/10 rounded-full overflow-hidden"
          role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
          aria-label={`${label}: ${pct}% of budget used`}>
          <div className={cn('h-full rounded-full transition-all duration-500', bar)} style={{ width: `${pct}%` }} />
        </div>
        <span className="text-xs text-[#9E9E9E] dark:text-[#6B8080] whitespace-nowrap w-28 text-right">
          {formatINR(spent)} / {formatINR(budget)}
        </span>
      </div>
      {status === 'exceeded' && (
        <p className="text-xs text-red-600 dark:text-red-400">
          Over by {formatINR(spent - budget)}
        </p>
      )}
    </div>
  );
}

// ── GoalProgress ──────────────────────────────────────────────────────────────
interface GoalProgressProps {
  name: string;
  current: number;
  target: number;
  deadline: string;
  monthlyContribution: number;
}

export function GoalProgress({ name, current, target, deadline, monthlyContribution }: GoalProgressProps) {
  const pct = Math.min(100, Math.round((current / target) * 100));
  return (
    <div className="space-y-2">
      {name && (
        <div className="flex items-start justify-between">
          <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#F0EEEC]">{name}</p>
          <p className="text-sm font-bold text-[#A25524]">{pct}%</p>
        </div>
      )}
      <div className="h-1.5 bg-[#EDE8E3] dark:bg-white/10 rounded-full overflow-hidden"
        role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}
        aria-label={`${name}: ${pct}% of goal reached`}>
        <div className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: '#A25524' }} />
      </div>
      <div className="flex justify-between text-xs text-[#9E9E9E] dark:text-[#6B8080]">
        <span>{formatINR(current)} of {formatINR(target)}</span>
        <span>By {new Date(deadline).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
      </div>
      {monthlyContribution > 0 && (
        <p className="text-xs text-[#9E9E9E] dark:text-[#6B8080]">
          ₹{monthlyContribution.toLocaleString('en-IN')}/month contribution
        </p>
      )}
    </div>
  );
}
