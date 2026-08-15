// ── Financial Health Page ─────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import { Sparkles, TrendingUp, TrendingDown } from 'lucide-react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { financialHealthService } from '@/services/financialHealthService';
import { FinancialCard } from '@/components/ui/FinancialCard';
import { LoadingState, ErrorState } from '@/components/ui/index';
import type { FinancialHealth } from '@/types/financialHealth';

function ScoreRing({ score }: { score: number }) {
  const pct = score / 100;
  const r = 52;
  const circ = 2 * Math.PI * r;
  const color = score >= 75 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <div className="flex flex-col items-center justify-center py-4">
      <svg width="140" height="140" viewBox="0 0 140 140" aria-label={`Financial health score: ${score} out of 100`} role="img">
        <circle cx="70" cy="70" r={r} fill="none" stroke="#f4f1ef" strokeWidth="10" />
        <circle
          cx="70" cy="70" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)}
          strokeLinecap="round"
          transform="rotate(-90 70 70)"
        />
        <text x="70" y="67" textAnchor="middle" fontSize="24" fontWeight="700" fill="#063737">{score}</text>
        <text x="70" y="85" textAnchor="middle" fontSize="11" fill="#9E9E9E">out of 100</text>
      </svg>
      <p className="text-sm font-medium" style={{ color }}>{score >= 75 ? 'Good' : score >= 50 ? 'Fair' : 'Needs Work'}</p>
    </div>
  );
}

export default function FinancialHealthPage() {
  const [health, setHealth] = useState<FinancialHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    financialHealthService.get().then(setHealth).catch(() => setError('Unable to load financial health.')).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState message="Loading financial health..." />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!health) return null;

  const metricsArray = Object.values(health.metrics);
  const radarData = metricsArray.map((m) => ({ metric: m.label.replace(' ', '\n'), score: m.score }));

  return (
    <div className="space-y-6 fade-in">
      <div className="page-header">
        <h2 className="page-title">Financial Health</h2>
        <p className="page-subtitle">Powered by your verified financial data — not independently calculated by AI</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Score ring */}
        <FinancialCard title="Overall Score">
          <ScoreRing score={health.overallScore} />
          <div className="flex items-center justify-center gap-2 mt-2">
            {health.scoreChange >= 0 ? (
              <><TrendingUp className="w-4 h-4 text-green-600" aria-hidden /><span className="text-sm text-green-600 font-medium">+{health.scoreChange} points this month</span></>
            ) : (
              <><TrendingDown className="w-4 h-4 text-red-600" aria-hidden /><span className="text-sm text-red-600 font-medium">{health.scoreChange} points this month</span></>
            )}
          </div>
        </FinancialCard>

        {/* Radar chart */}
        <FinancialCard title="Metric Breakdown" className="md:col-span-2">
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: '#5C5C5C' }} />
              <Radar dataKey="score" fill="#A25524" fillOpacity={0.25} stroke="#A25524" strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </FinancialCard>
      </div>

      {/* Metric details */}
      <FinancialCard title="Detailed Metrics">
        <div className="grid sm:grid-cols-2 gap-5">
          {metricsArray.map((metric) => {
            const color = metric.score >= 75 ? 'bg-green-500' : metric.score >= 50 ? 'bg-amber-500' : 'bg-red-500';
            return (
              <div key={metric.label} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#063737]">{metric.label}</span>
                  <span className="text-sm font-bold text-[#063737]">{metric.score}/100</span>
                </div>
                <div className="h-2 bg-[#f4f1ef] rounded-full overflow-hidden"
                  role="progressbar" aria-valuenow={metric.score} aria-valuemin={0} aria-valuemax={100}
                  aria-label={`${metric.label}: ${metric.score}/100`}>
                  <div className={`h-full rounded-full ${color} transition-all`} style={{ width: `${metric.score}%` }} />
                </div>
                <p className="text-xs text-[#9E9E9E]">{metric.description}</p>
              </div>
            );
          })}
        </div>
      </FinancialCard>

      {/* AI Explanation */}
      <div className="card border-[#A25524]/20 bg-[#A25524]/5">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-[#A25524]" aria-hidden />
          <span className="text-sm font-semibold text-[#A25524]">Why Did My Score Change?</span>
          <span className="text-xs text-[#9E9E9E]">— AI Explanation</span>
        </div>
        <p className="text-sm text-[#5C5C5C] leading-relaxed">{health.aiExplanation}</p>
        <p className="text-xs text-[#9E9E9E] mt-3">
          The financial health score is calculated by the FinWise backend using verified metrics. This explanation is generated by the AI to help you understand the result — it does not modify or override the score.
        </p>
      </div>
    </div>
  );
}
