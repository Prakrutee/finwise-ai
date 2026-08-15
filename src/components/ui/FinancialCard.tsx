import React from 'react';
import { cn } from '@/utils/helpers';

interface FinancialCardProps {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  headerBorder?: boolean;
  compact?: boolean;
}

export function FinancialCard({
  title, children, action, className, headerBorder = true, compact,
}: FinancialCardProps) {
  return (
    <div className={cn('card', className)}>
      <div className={cn(
        'flex items-center justify-between',
        headerBorder ? 'pb-4 mb-4 border-b border-[#EDE8E3] dark:border-white/10' : 'mb-4',
        compact && 'pb-3 mb-3',
      )}>
        <h3 className="text-sm font-semibold text-[#063737] dark:text-[#E8C9CF]">{title}</h3>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>
      {children}
    </div>
  );
}
