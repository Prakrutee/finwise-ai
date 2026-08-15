// ── AI Insight Card ───────────────────────────────────────────────────────────
import { Sparkles, TrendingDown, TrendingUp, AlertTriangle, Lightbulb } from 'lucide-react';
import { cn } from '@/utils/helpers';
import type { AIInsight } from '@/types/analytics';

const INSIGHT_CONFIG = {
  spending_insight: {
    icon: TrendingDown,
    label: 'Spending Insight',
    colors: 'bg-[#E8C9CF]/20 border-[#E8C9CF]/60 dark:bg-[#E8C9CF]/10 dark:border-[#E8C9CF]/20',
    iconColor: 'text-[#A25524]',
    labelColor: 'text-[#A25524]',
  },
  saving_insight: {
    icon: TrendingUp,
    label: 'Saving Insight',
    colors: 'bg-[#808000]/10 border-[#808000]/30 dark:bg-[#808000]/15 dark:border-[#808000]/20',
    iconColor: 'text-[#808000] dark:text-[#A0A800]',
    labelColor: 'text-[#808000] dark:text-[#A0A800]',
  },
  warning: {
    icon: AlertTriangle,
    label: 'Warning',
    colors: 'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-700/30',
    iconColor: 'text-amber-600 dark:text-amber-400',
    labelColor: 'text-amber-700 dark:text-amber-400',
  },
  recommendation: {
    icon: Lightbulb,
    label: 'Recommendation',
    colors: 'bg-[#063737]/5 border-[#063737]/15 dark:bg-white/5 dark:border-white/10',
    iconColor: 'text-[#063737] dark:text-[#A8C8C8]',
    labelColor: 'text-[#063737] dark:text-[#A8C8C8]',
  },
};

interface AIInsightCardProps {
  insight: AIInsight;
  compact?: boolean;
}

export function AIInsightCard({ insight, compact }: AIInsightCardProps) {
  const config = INSIGHT_CONFIG[insight.type];
  const Icon = config.icon;

  return (
    <div className={cn('rounded-xl border p-3.5 space-y-2', config.colors)}>
      <div className="flex items-center gap-2">
        <Icon className={cn('w-3.5 h-3.5 flex-shrink-0', config.iconColor)} aria-hidden />
        <span className={cn('text-[10px] font-bold uppercase tracking-widest', config.labelColor)}>
          {config.label}
        </span>
        <span className="flex items-center gap-1 text-[10px] text-[#9E9E9E] dark:text-[#6B8080] ml-auto">
          <Sparkles className="w-2.5 h-2.5" aria-hidden /> AI/ML
        </span>
      </div>
      {!compact && <p className="text-xs font-semibold text-[#1A1A1A] dark:text-[#F0EEEC]">{insight.title}</p>}
      <p className="text-xs text-[#5C5C5C] dark:text-[#A0B0B0] leading-relaxed">{insight.message}</p>
    </div>
  );
}
