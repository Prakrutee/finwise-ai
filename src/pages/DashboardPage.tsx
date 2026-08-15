// ── Dashboard Page ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet, TrendingUp, TrendingDown, PiggyBank,
  HeartPulse, Target, GraduationCap, ArrowRight, Zap,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { StatCard } from '@/components/ui/StatCard';
import { FinancialCard } from '@/components/ui/FinancialCard';
import { ErrorState, GoalProgress } from '@/components/ui/index';
import { StatCardSkeleton } from '@/components/ui/Skeleton';
import { AIInsightCard } from '@/components/analytics/AIInsightCard';
import { incomeService } from '@/services/incomeService';
import { analyticsService } from '@/services/analyticsService';
import { goalService } from '@/services/goalService';
import { formatINR, getGreeting } from '@/utils/helpers';
import type { DashboardSummary } from '@/types/income';
import type { AIInsight, MonthlyTrendPoint } from '@/types/analytics';
import type { Goal } from '@/types/goal';
import { useAuthStore } from '@/store/authStore';

const ChartTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white dark:bg-[#0A4D4D] border border-[#EDE8E3] dark:border-[#0D5F5F] rounded-xl p-3 shadow-modal text-xs">
      <p className="font-semibold text-[#063737] dark:text-[#E8C9CF] mb-1">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color }}>{p.name}: {formatINR(p.value)}</p>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [trend, setTrend] = useState<MonthlyTrendPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [sum, ins, gls, tr] = await Promise.all([
          incomeService.getDashboardSummary(),
          analyticsService.getInsights(),
          goalService.getAll(),
          analyticsService.getMonthlyTrend(),
        ]);
        setSummary(sum);
        setInsights(ins.slice(0, 3));
        setGoals(gls.filter((g) => g.status === 'active').slice(0, 3));
        setTrend(tr);
      } catch {
        setError('Unable to load dashboard data.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const displayName = user?.name?.split(' ')[0] ?? summary?.userName?.split(' ')[0] ?? 'there';

  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div className="space-y-6 fade-in">
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[#9E9E9E] dark:text-[#6B8080]">{getGreeting()}</p>
          <h2 className="text-2xl font-bold text-[#063737] dark:text-[#E8C9CF]">
            {displayName} 👋
          </h2>
          <p className="text-sm text-[#9E9E9E] dark:text-[#6B8080] mt-0.5">
            Here's your financial overview
          </p>
        </div>
        <Link
          to="/ai-bot"
          className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors"
          style={{ backgroundColor: '#A25524' }}
        >
          <Zap className="w-4 h-4" aria-hidden />
          Ask FinWise AI
        </Link>
      </div>

      {/* ── Hero metric + stat grid ─────────────────────────────────── */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 7 }).map((_, i) => <StatCardSkeleton key={i} />)}
        </div>
      ) : (
        <>
          {/* Top hero row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Monthly Income"
              value={formatINR(summary!.monthlyIncome)}
              icon={<TrendingUp className="w-4 h-4" />}
              trend={{ value: 9.7, label: 'vs last month' }}
              accent
              className="sm:col-span-1"
            />
            <StatCard
              title="Total Expenses"
              value={formatINR(summary!.totalExpenses)}
              icon={<TrendingDown className="w-4 h-4" />}
              trend={{ value: -10, label: 'vs last month' }}
            />
            <StatCard
              title="Remaining Balance"
              value={formatINR(summary!.remainingBalance)}
              icon={<Wallet className="w-4 h-4" />}
              subtitle="After expenses this month"
              soft
            />
          </div>

          {/* Second row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              title="Current Savings"
              value={formatINR(summary!.currentSavings)}
              icon={<PiggyBank className="w-4 h-4" />}
              olive
            />
            <StatCard
              title="Active Loans"
              value={`${summary!.activeLoans}`}
              icon={<GraduationCap className="w-4 h-4" />}
              subtitle="Education loan"
            />
            <StatCard
              title="Goal Progress"
              value={`${summary!.savingsGoalProgress}%`}
              icon={<Target className="w-4 h-4" />}
              subtitle="Across all goals"
            />
            <StatCard
              title="Financial Health"
              value={`${summary!.financialHealthScore}/100`}
              icon={<HeartPulse className="w-4 h-4" />}
              trend={{ value: 4, label: 'points' }}
              soft
            />
          </div>
        </>
      )}

      {/* ── Charts + Goals row ──────────────────────────────────────── */}
      <div className="grid md:grid-cols-3 gap-5">
        {/* Income vs Expense bar chart */}
        <FinancialCard
          title="Income vs Expenses"
          className="md:col-span-2"
          action={<Link to="/analytics" className="text-xs text-[#A25524] hover:underline font-medium">View all →</Link>}
        >
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={trend} barCategoryGap="35%">
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE8E3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9E9E9E' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9E9E9E' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v/1000}k`} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="income" fill="#063737" name="Income" radius={[4,4,0,0]} />
              <Bar dataKey="expenses" fill="#E8C9CF" name="Expenses" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </FinancialCard>

        {/* Savings goals */}
        <FinancialCard
          title="Savings Goals"
          action={<Link to="/savings-goals" className="text-xs text-[#A25524] hover:underline font-medium flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>}
        >
          <div className="space-y-4">
            {loading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <div key={i} className="h-8 rounded-lg bg-[#EDE8E3] dark:bg-white/10 animate-pulse" />)}
              </div>
            ) : goals.map((g) => (
              <GoalProgress key={g.id} name={g.name} current={g.currentAmount}
                target={g.targetAmount} deadline={g.deadline} monthlyContribution={g.monthlyContribution} />
            ))}
          </div>
        </FinancialCard>
      </div>

      {/* ── Savings trend + AI Insights ─────────────────────────────── */}
      <div className="grid md:grid-cols-5 gap-5">
        {/* Savings trend line */}
        <FinancialCard title="Savings Trend" className="md:col-span-2">
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EDE8E3" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9E9E9E' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<ChartTooltip />} />
              <Line type="monotone" dataKey="savings" stroke="#808000" strokeWidth={2.5} dot={false} name="Savings" />
            </LineChart>
          </ResponsiveContainer>
        </FinancialCard>

        {/* AI Insights */}
        <FinancialCard
          title="AI Insights"
          className="md:col-span-3"
          action={<Link to="/analytics" className="text-xs text-[#A25524] hover:underline font-medium">All insights →</Link>}
        >
          <div className="space-y-2">
            {loading ? (
              <div className="space-y-2">
                {[1,2].map(i => <div key={i} className="h-16 rounded-xl bg-[#EDE8E3] dark:bg-white/10 animate-pulse" />)}
              </div>
            ) : insights.map((ins) => (
              <AIInsightCard key={ins.id} insight={ins} compact />
            ))}
          </div>
        </FinancialCard>
      </div>

      {/* ── Quick actions ────────────────────────────────────────────── */}
      <div>
        <p className="text-xs font-semibold text-[#9E9E9E] dark:text-[#6B8080] uppercase tracking-widest mb-3">
          Quick Actions
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { to: '/affordability',    label: 'Can I Afford This?', icon: '🤔', desc: 'Check any purchase' },
            { to: '/loan',             label: 'Education Loan',     icon: '🎓', desc: 'View loan details' },
            { to: '/scholarships',     label: 'Scholarships',       icon: '🏆', desc: 'Find opportunities' },
            { to: '/financial-health', label: 'Financial Health',   icon: '❤️', desc: 'Your health score' },
          ].map((item) => (
            <Link key={item.to} to={item.to}
              className="flex items-center gap-3 p-4 rounded-[16px] border border-[#EDE8E3] dark:border-[#0D5F5F]
                bg-white dark:bg-[#0A4D4D] hover:border-[#A25524] dark:hover:border-[#A25524]/50
                hover:shadow-card-hover transition-all group"
            >
              <span className="text-xl flex-shrink-0">{item.icon}</span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#063737] dark:text-[#E8C9CF] group-hover:text-[#A25524] transition-colors truncate">
                  {item.label}
                </p>
                <p className="text-[10px] text-[#9E9E9E] dark:text-[#6B8080] truncate">{item.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
