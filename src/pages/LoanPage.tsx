// ── Education Loan Page ───────────────────────────────────────────────────────
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, AlertCircle } from 'lucide-react';
import { loanService } from '@/services/loanService';
import { FinancialCard } from '@/components/ui/FinancialCard';
import { LoadingState, ErrorState, Alert } from '@/components/ui/index';
import { formatINR, formatDate } from '@/utils/helpers';
import type { Loan } from '@/types/loan';

function LoanDetailRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-[#e5e7eb] last:border-0">
      <span className="text-sm text-[#5C5C5C] dark:text-[#A0B0B0]">{label}</span>
      <span className={`text-sm font-semibold ${highlight ? 'text-[#A25524]' : 'text-[#063737]'}`}>{value}</span>
    </div>
  );
}

export default function LoanPage() {
  const [loan, setLoan] = useState<Loan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loanService.getAll().then((loans) => {
      setLoan(loans[0] ?? null);
    }).catch(() => setError('Unable to load loan details.')).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingState message="Loading loan details..." />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!loan) return (
    <div className="page-header">
      <h2 className="page-title">Education Loan</h2>
      <p className="mt-4 text-[#9E9E9E]">No active education loan found.</p>
    </div>
  );

  const usedPercent = Math.round((loan.amountUsed / loan.principalAmount) * 100);

  return (
    <div className="space-y-6 fade-in">
      <div className="page-header">
        <h2 className="page-title">Education Loan</h2>
        <p className="page-subtitle">{loan.name}</p>
      </div>

      <Alert variant="info">
        All financial values shown here — including EMI, interest, and total repayment — are calculated by the FinWise backend financial service. The frontend only displays verified values.
      </Alert>

      {/* Loan overview cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {[
          { label: 'Loan Amount', value: formatINR(loan.principalAmount) },
          { label: 'Amount Used', value: formatINR(loan.amountUsed), highlight: true },
          { label: 'Remaining', value: formatINR(loan.remainingLoan) },
          { label: 'Monthly EMI', value: formatINR(loan.emi), highlight: true },
          { label: 'Interest Rate', value: `${loan.interestRate}% p.a.` },
          { label: 'Tenure', value: `${loan.tenureMonths / 12} years` },
        ].map((item) => (
          <div key={item.label} className={`card ${item.highlight ? 'border-l-4 border-l-[#A25524]' : ''}`}>
            <p className="text-xs text-[#9E9E9E] mb-1">{item.label}</p>
            <p className={`text-xl font-bold ${item.highlight ? 'text-[#A25524]' : 'text-[#063737]'}`}>{item.value}</p>
          </div>
        ))}
      </div>

      {/* Usage bar */}
      <FinancialCard title="Loan Utilization">
        <div className="space-y-3">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-[#9E9E9E]">Used: {formatINR(loan.amountUsed)}</span>
            <span className="text-[#9E9E9E]">Total: {formatINR(loan.principalAmount)}</span>
          </div>
          <div className="h-4 bg-[#f4f1ef] rounded-full overflow-hidden"
            role="progressbar" aria-valuenow={usedPercent} aria-valuemin={0} aria-valuemax={100}
            aria-label={`Loan utilization: ${usedPercent}% used`}>
            <div className="h-full bg-[#A25524] rounded-full transition-all flex items-center justify-end pr-2"
              style={{ width: `${usedPercent}%` }}>
              <span className="text-[10px] text-white font-bold">{usedPercent}%</span>
            </div>
          </div>
          <p className="text-xs text-[#9E9E9E]">
            {formatINR(loan.remainingLoan)} ({100 - usedPercent}%) available to disburse
          </p>
        </div>
      </FinancialCard>

      {/* Repayment details */}
      <FinancialCard title="Repayment Details">
        <div>
          <LoanDetailRow label="Total Repayment" value={formatINR(loan.totalRepayment)} highlight />
          <LoanDetailRow label="Total Interest" value={formatINR(loan.totalInterest)} />
          <LoanDetailRow label="Monthly EMI" value={formatINR(loan.emi)} highlight />
          <LoanDetailRow label="Loan Start Date" value={formatDate(loan.loanStartDate)} />
          <LoanDetailRow label="Repayment Starts" value={formatDate(loan.repaymentStartDate)} />
          <LoanDetailRow label="Status" value={loan.status.charAt(0).toUpperCase() + loan.status.slice(1)} />
        </div>
        <div className="mt-4 p-3 bg-[#E8C9CF]/10 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-[#A25524] flex-shrink-0 mt-0.5" aria-hidden />
            <p className="text-xs text-[#5C5C5C] dark:text-[#A0B0B0]">
              <strong>Note:</strong> EMI of {formatINR(loan.emi)} begins on {formatDate(loan.repaymentStartDate)}. Total interest payable is {formatINR(loan.totalInterest)}. All calculations are provided by the FinWise financial backend.
            </p>
          </div>
        </div>
      </FinancialCard>

      {/* Link to usage */}
      <div className="card bg-[#063737] text-white flex items-center justify-between p-5">
        <div>
          <p className="font-semibold mb-1">Where did my loan go?</p>
          <p className="text-sm text-[#E8C9CF]">See a detailed breakdown of how your loan was used</p>
        </div>
        <Link to="/loan/usage" className="flex items-center gap-2 bg-[#A25524] hover:bg-[#7a3a2d] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex-shrink-0">
          View Usage <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
