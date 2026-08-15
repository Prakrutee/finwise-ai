// ── Analytics Page ────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend,
} from 'recharts';
import { analyticsService } from '@/services/analyticsService';
import { FinancialCard } from '@/components/ui/FinancialCard';
import { LoadingState, ErrorState } from '@/components/ui/index';
import { AIInsightCard } from '@/components/analytics/AIInsightCard';
import { formatINR } from '@/utils/helpers';
import type { AnalyticsSummary, CategoryBreakdown, MonthlyTrendPoint, AIInsight } from '@/types/analytics';

const PALETTE = ['#A25524','#AB776B','#5C5C5C','#AC968E','#9E9E9E','#063737','#D4A99A','#6B8E8F'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[#e5e7eb] rounded-lg p-3 shadow-lg text-sm">
      <p className="font-semibold text-[#063737] mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {formatINR(p.value)}</p>
      ))}
    </div>
  );
};

export default function AnalyticsPage() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [categories, setCategories] = useState<CategoryBreakdown[]>([]);
  const [trend, setTrend] = useState<MonthlyTrendPoint[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [sum, cats, tr, ins] = await Promise.all([
          analyticsService.getSummary(),
          analyticsService.getCategoryBreakdown(),
          analyticsService.getMonthlyTrend(),
          analyticsService.getInsights(),
        ]);
        setSummary(sum);
        setCategories(cats);
        setTrend(tr);
        setInsights(ins);
      } catch {
        setError('Unable to load analytics.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <LoadingState message="Loading analytics..." />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="space-y-6 fade-in">
      <div className="page-header">
        <h2 className="page-title">Analytics</h2>
        <p className="page-subtitle">Your spending patterns and financial trends</p>
      </div>

      {/* Monthly Summary */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="card">
          <p className="section-subtitle mb-1">Monthly Income</p>
          <p className="text-2xl font-bold text-[#063737]">{formatINR(summary!.currentMonthIncome)}</p>
          <p className={`text-xs mt-1 font-medium ${summary!.incomeChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {summary!.incomeChange >= 0 ? '↑' : '↓'} {Math.abs(summary!.incomeChange).toFixed(1)}% vs last month
          </p>
        </div>
        <div className="card">
          <p className="section-subtitle mb-1">Monthly Expenses</p>
          <p className="text-2xl font-bold text-[#063737]">{formatINR(summary!.currentMonthExpenses)}</p>
          <p className={`text-xs mt-1 font-medium ${summary!.expensesChange <= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {summary!.expensesChange >= 0 ? '↑' : '↓'} {Math.abs(summary!.expensesChange).toFixed(1)}% vs last month
          </p>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Monthly Trend */}
        <FinancialCard title="Monthly Trend">
          <p className="text-xs text-[#9E9E9E] mb-4">Income, expenses & savings over 6 months</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9E9E9E' }} />
              <YAxis tick={{ fontSize: 12, fill: '#9E9E9E' }} tickFormatter={(v) => `₹${v/1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="income" stroke="#A25524" strokeWidth={2} dot={{ r: 3 }} name="Income" />
              <Line type="monotone" dataKey="expenses" stroke="#AB776B" strokeWidth={2} dot={{ r: 3 }} name="Expenses" />
              <Line type="monotone" dataKey="savings" stroke="#5C5C5C" strokeWidth={2} dot={{ r: 3 }} name="Savings" strokeDasharray="4 2" />
            </LineChart>
          </ResponsiveContainer>
        </FinancialCard>

        {/* Income vs Expenses Bar */}
        <FinancialCard title="Income vs Expenses">
          <p className="text-xs text-[#9E9E9E] mb-4">Monthly comparison</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={trend} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9E9E9E' }} />
              <YAxis tick={{ fontSize: 12, fill: '#9E9E9E' }} tickFormatter={(v) => `₹${v/1000}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="income" fill="#A25524" name="Income" radius={[3,3,0,0]} />
              <Bar dataKey="expenses" fill="#AC968E" name="Expenses" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </FinancialCard>
      </div>

      {/* Category Breakdown + Pie */}
      <div className="grid md:grid-cols-5 gap-6">
        {/* Pie chart */}
        <FinancialCard title="Category Breakdown" className="md:col-span-2">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={categories}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                dataKey="amount"
                nameKey="category"
                paddingAngle={2}
              >
                {categories.map((_, i) => (
                  <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => formatINR(v)} />
            </PieChart>
          </ResponsiveContainer>
        </FinancialCard>

        {/* Ranked list */}
        <FinancialCard title="Top Spending Categories" className="md:col-span-3">
          <p className="text-xs text-[#9E9E9E] mb-4">Ranked by spend this month</p>
          <div className="space-y-3">
            {[...categories].sort((a, b) => b.amount - a.amount).map((cat, i) => {
              const prev = cat.previousAmount ?? cat.amount;
              const change = prev > 0 ? ((cat.amount - prev) / prev) * 100 : 0;
              return (
                <div key={cat.category} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-[#AC968E] w-4">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-[#063737] capitalize">{cat.category}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#063737]">{formatINR(cat.amount)}</span>
                        {change !== 0 && (
                          <span className={`text-xs font-medium ${change > 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {change > 0 ? '↑' : '↓'}{Math.abs(change).toFixed(0)}%
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="h-1.5 bg-[#f4f1ef] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${cat.percentage}%`, backgroundColor: PALETTE[i % PALETTE.length] }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-[#9E9E9E] w-10 text-right">{cat.percentage}%</span>
                </div>
              );
            })}
          </div>
        </FinancialCard>
      </div>

      {/* AI Insights */}
      <FinancialCard title="AI/ML Insights">
        <p className="text-xs text-[#9E9E9E] mb-4">
          These insights are generated from your transaction patterns and are labelled clearly. They are not financial advice.
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          {insights.map((ins) => (
            <AIInsightCard key={ins.id} insight={ins} />
          ))}
        </div>
      </FinancialCard>
    </div>
  );
}
