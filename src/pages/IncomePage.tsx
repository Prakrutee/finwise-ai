// ── Income & Expense Tracker Page ─────────────────────────────────────────────
import { useEffect, useState } from 'react';
import { incomeService } from '@/services/incomeService';
import { FinancialCard } from '@/components/ui/FinancialCard';
import { LoadingState, ErrorState } from '@/components/ui/index';
import { formatINR, capitalize } from '@/utils/helpers';
import type { IncomeSummary } from '@/types/income';

const SOURCE_TYPE_LABEL: Record<string, string> = {
  salary: 'Salary', stipend: 'Stipend', allowance: 'Allowance',
  freelance: 'Freelance', part_time: 'Part-time', scholarship: 'Scholarship', other: 'Other',
};

export default function IncomePage() {
  const [summary, setSummary] = useState<IncomeSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    incomeService.getSummary().then(setSummary).catch(() => setError('Unable to load income data.')).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState message="Loading income data..." />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!summary) return null;

  const flowItems = [
    { label: 'Monthly Income', value: summary.monthlyIncome, sign: '+', color: 'text-green-600', arrow: false },
    { label: 'Essential Expenses', value: summary.essentialExpenses, sign: '−', color: 'text-red-600', arrow: true },
    { label: 'Discretionary Expenses', value: summary.discretionaryExpenses, sign: '−', color: 'text-red-600', arrow: true },
    { label: 'Savings', value: summary.savings, sign: '→', color: 'text-blue-600', arrow: true },
  ];

  const savingsRate = Math.round((summary.savings / summary.monthlyIncome) * 100);
  const essentialRate = Math.round((summary.essentialExpenses / summary.monthlyIncome) * 100);
  const discretionaryRate = Math.round((summary.discretionaryExpenses / summary.monthlyIncome) * 100);

  return (
    <div className="space-y-6 fade-in">
      <div className="page-header">
        <h2 className="page-title">Income & Expenses</h2>
        <p className="page-subtitle">September 2024 — How your money flows</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Flow visualization */}
        <FinancialCard title="Monthly Cash Flow">
          <div className="space-y-2">
            {flowItems.map((item) => (
              <div key={item.label}>
                {item.arrow && (
                  <div className="flex justify-center py-1">
                    <div className="w-0.5 h-4 bg-[#e5e7eb]" />
                  </div>
                )}
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#f7f8fa] border border-[#e5e7eb]">
                  <div className="flex items-center gap-3">
                    <span className={`text-lg font-bold ${item.color}`}>{item.sign}</span>
                    <span className="text-sm font-medium text-[#063737]">{item.label}</span>
                  </div>
                  <span className={`text-base font-bold ${item.color}`}>{formatINR(item.value)}</span>
                </div>
              </div>
            ))}

            {/* Divider + Remaining */}
            <div className="flex justify-center py-1">
              <div className="w-0.5 h-4 bg-[#e5e7eb]" />
            </div>
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#063737] text-white">
              <span className="text-sm font-semibold">= Remaining</span>
              <span className="text-lg font-bold text-[#E8C9CF]">{formatINR(summary.remaining)}</span>
            </div>
          </div>
        </FinancialCard>

        {/* Distribution */}
        <div className="space-y-4">
          <FinancialCard title="Income Distribution">
            <div className="space-y-3">
              {[
                { label: 'Essential Expenses', pct: essentialRate, color: 'bg-[#A25524]' },
                { label: 'Discretionary', pct: discretionaryRate, color: 'bg-[#E8C9CF]' },
                { label: 'Savings', pct: savingsRate, color: 'bg-[#5C5C5C]' },
                { label: 'Remaining Buffer', pct: Math.round((summary.remaining / summary.monthlyIncome) * 100), color: 'bg-[#AC968E]' },
              ].map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#5C5C5C] font-medium">{item.label}</span>
                    <span className="text-[#9E9E9E]">{item.pct}%</span>
                  </div>
                  <div className="h-2 bg-[#f4f1ef] rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </FinancialCard>

          {/* Income Sources */}
          <FinancialCard title="Income Sources">
            <div className="space-y-2">
              {summary.incomeSources.map((src) => (
                <div key={src.id} className="flex items-center justify-between py-2 border-b border-[#e5e7eb] last:border-0">
                  <div>
                    <p className="text-sm font-medium text-[#063737]">{src.label}</p>
                    <p className="text-xs text-[#9E9E9E]">{SOURCE_TYPE_LABEL[src.type] ?? capitalize(src.type)}</p>
                  </div>
                  <span className="text-sm font-bold text-green-600">+{formatINR(src.amount)}</span>
                </div>
              ))}
            </div>
          </FinancialCard>
        </div>
      </div>
    </div>
  );
}
