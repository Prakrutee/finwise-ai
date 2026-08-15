import React from 'react';
import { cn } from '@/utils/helpers';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: { value: number; label: string };
  accent?: boolean;
  soft?: boolean;  // uses #E8C9CF background
  olive?: boolean; // uses olive/savings tint
  className?: string;
}

export function StatCard({
  title, value, subtitle, icon, trend, accent, soft, olive, className,
}: StatCardProps) {
  return (
    <div className={cn(
      'relative overflow-hidden rounded-[16px] p-5 border transition-shadow hover:shadow-card-hover',
      accent
        ? 'bg-[#063737] dark:bg-[#0A4D4D] border-[#063737] dark:border-[#0D5F5F]'
        : soft
        ? 'bg-[#E8C9CF]/30 dark:bg-[#E8C9CF]/10 border-[#E8C9CF] dark:border-[#E8C9CF]/20'
        : olive
        ? 'bg-[#808000]/10 dark:bg-[#808000]/15 border-[#808000]/30'
        : 'bg-white dark:bg-[#0A4D4D] border-[#EDE8E3] dark:border-[#0D5F5F]',
      'shadow-card',
      className,
    )}>
      <div className="flex items-start justify-between mb-3">
        <p className={cn(
          'text-xs font-medium uppercase tracking-wide',
          accent ? 'text-white/60' : soft ? 'text-[#A25524]' : olive ? 'text-[#808000]' : 'text-[#9E9E9E] dark:text-[#6B8080]',
        )}>
          {title}
        </p>
        {icon && (
          <span className={cn(
            'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0',
            accent ? 'bg-white/10' : soft ? 'bg-[#A25524]/15' : olive ? 'bg-[#808000]/20' : 'bg-[#F8F4F0] dark:bg-white/10',
          )}>
            <span className={cn(
              accent ? 'text-white' : soft ? 'text-[#A25524]' : olive ? 'text-[#808000]' : 'text-[#A25524]',
            )}>
              {icon}
            </span>
          </span>
        )}
      </div>

      <p className={cn(
        'text-2xl font-bold tracking-tight leading-none mb-1',
        accent ? 'text-white' : olive ? 'text-[#808000] dark:text-[#A0A800]' : 'text-[#063737] dark:text-[#F0EEEC]',
      )}>
        {value}
      </p>

      {subtitle && (
        <p className={cn(
          'text-xs mt-1.5',
          accent ? 'text-white/50' : 'text-[#9E9E9E] dark:text-[#6B8080]',
        )}>
          {subtitle}
        </p>
      )}

      {trend && (
        <div className={cn(
          'flex items-center gap-1 mt-2 text-xs font-semibold',
          trend.value >= 0
            ? accent ? 'text-green-300' : 'text-green-600 dark:text-green-400'
            : accent ? 'text-red-300' : 'text-red-500 dark:text-red-400',
        )}>
          <span>{trend.value >= 0 ? '↑' : '↓'}</span>
          <span>{Math.abs(trend.value)}% {trend.label}</span>
        </div>
      )}

      {/* Subtle decorative circle */}
      {accent && (
        <div className="absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-white/5 pointer-events-none" />
      )}
    </div>
  );
}
