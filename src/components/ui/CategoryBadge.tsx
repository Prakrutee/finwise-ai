import { cn, capitalize } from '@/utils/helpers';
import type { TransactionCategory, TransactionType } from '@/types/transaction';

const CATEGORY_COLORS: Record<TransactionCategory, string> = {
  education:      'bg-[#063737]/10 text-[#063737] dark:bg-[#E8C9CF]/10 dark:text-[#E8C9CF]',
  food:           'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  shopping:       'bg-[#E8C9CF]/50 text-[#A25524] dark:bg-[#E8C9CF]/20 dark:text-[#E8C9CF]',
  healthcare:     'bg-[#808000]/15 text-[#566600] dark:bg-[#808000]/20 dark:text-[#A0A800]',
  transportation: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
  accommodation:  'bg-slate-100 text-slate-700 dark:bg-slate-800/50 dark:text-slate-300',
  entertainment:  'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
  utilities:      'bg-gray-100 text-gray-600 dark:bg-gray-800/50 dark:text-gray-300',
  personal:       'bg-[#E8C9CF]/30 text-[#A25524] dark:bg-[#E8C9CF]/10 dark:text-[#E8C9CF]',
  other:          'bg-gray-100 text-gray-600 dark:bg-gray-800/50 dark:text-gray-300',
};

const TYPE_COLORS: Record<TransactionType, string> = {
  income:      'bg-[#808000]/15 text-[#566600] dark:bg-[#808000]/20 dark:text-[#A0A800]',
  expense:     'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  loan:        'bg-[#063737]/10 text-[#063737] dark:bg-[#E8C9CF]/10 dark:text-[#E8C9CF]',
  scholarship: 'bg-[#808000]/15 text-[#566600] dark:bg-[#808000]/20 dark:text-[#A0A800]',
  savings:     'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
};

interface CategoryBadgeProps {
  category?: TransactionCategory;
  type?: TransactionType;
  className?: string;
}

export function CategoryBadge({ category, type, className }: CategoryBadgeProps) {
  if (type) {
    return <span className={cn('badge', TYPE_COLORS[type], className)}>{capitalize(type)}</span>;
  }
  if (category) {
    return <span className={cn('badge', CATEGORY_COLORS[category], className)}>{capitalize(category)}</span>;
  }
  return null;
}
