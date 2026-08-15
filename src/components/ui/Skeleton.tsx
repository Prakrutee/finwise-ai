// ── Skeleton loader components ────────────────────────────────────────────────
import { cn } from '@/utils/helpers';

interface SkeletonProps { className?: string }

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div className={cn(
      'animate-pulse rounded-lg bg-[#EDE8E3] dark:bg-white/10',
      className,
    )} />
  );
}

export function StatCardSkeleton() {
  return (
    <div className="rounded-[16px] border border-[#EDE8E3] dark:border-[#0D5F5F] p-5 bg-white dark:bg-[#0A4D4D] shadow-card">
      <div className="flex items-start justify-between mb-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="w-8 h-8 rounded-xl" />
      </div>
      <Skeleton className="h-7 w-32 mb-1" />
      <Skeleton className="h-3 w-20 mt-2" />
    </div>
  );
}

export function TableRowSkeleton({ cols = 5 }: { cols?: number }) {
  return (
    <tr className="border-b border-[#EDE8E3] dark:border-white/10">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <Skeleton className="h-4 w-full" />
        </td>
      ))}
    </tr>
  );
}

export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="card space-y-3">
      <Skeleton className="h-4 w-36 mb-2" />
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton key={i} className={`h-3 ${i === lines - 1 ? 'w-3/4' : 'w-full'}`} />
      ))}
    </div>
  );
}
