// ── Reports Page (placeholder) ────────────────────────────────────────────────
import { FileText, Download, Calendar } from 'lucide-react';
import { FinancialCard } from '@/components/ui/FinancialCard';
import { EmptyState } from '@/components/ui/index';
import { formatDate } from '@/utils/helpers';

const REPORT_TYPES = [
  { label: 'Monthly Summary', desc: 'Income, expenses and savings for a month', icon: '📊' },
  { label: 'Semester Report', desc: 'Complete financial overview for a semester', icon: '📚' },
  { label: 'Annual Report', desc: 'Full year financial analysis', icon: '📈' },
  { label: 'On-Demand Report', desc: 'Generate a custom date range report', icon: '⚡' },
];

export default function ReportsPage() {
  const today = formatDate(new Date().toISOString());

  return (
    <div className="space-y-6 fade-in max-w-3xl">
      <div className="page-header">
        <h2 className="page-title">Reports</h2>
        <p className="page-subtitle">Generate and download your financial reports</p>
      </div>

      {/* Report types */}
      <FinancialCard title="Generate a Report">
        <div className="grid sm:grid-cols-2 gap-3">
          {REPORT_TYPES.map((rt) => (
            <button
              key={rt.label}
              className="flex items-start gap-3 p-4 rounded-xl border border-[#EDE8E3] dark:border-[#0D5F5F]
                text-left hover:border-[#A25524] hover:bg-[#A25524]/5 dark:hover:border-[#A25524]/40
                transition-all group"
            >
              <span className="text-xl flex-shrink-0">{rt.icon}</span>
              <div>
                <p className="text-sm font-semibold text-[#063737] dark:text-[#E8C9CF] group-hover:text-[#A25524] transition-colors">
                  {rt.label}
                </p>
                <p className="text-xs text-[#9E9E9E] dark:text-[#6B8080] mt-0.5">{rt.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </FinancialCard>

      {/* Previous reports */}
      <FinancialCard title="Previous Reports">
        <EmptyState
          icon={<FileText className="w-12 h-12" />}
          title="No reports generated yet"
          description="Generate your first financial report to see it here. Reports can be downloaded as PDF."
          action={
            <div className="flex items-center gap-2 text-xs text-[#9E9E9E] dark:text-[#6B8080] mt-2">
              <Calendar className="w-3.5 h-3.5" />
              <span>Available once backend reporting is connected. Last checked: {today}</span>
            </div>
          }
        />
      </FinancialCard>

      <div className="card bg-[#063737] dark:bg-[#0A4D4D]">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold text-white mb-1">Automated Reports</p>
            <p className="text-xs" style={{ color: '#A8C8C8' }}>
              Set up automatic monthly and semester reports. Reports will be generated and saved here.
              Download and share them at any time.
            </p>
          </div>
          <Download className="w-5 h-5 flex-shrink-0 ml-4" style={{ color: '#E8C9CF' }} aria-hidden />
        </div>
        <button className="mt-4 px-4 py-2 rounded-[10px] text-sm font-semibold text-white transition-colors"
          style={{ backgroundColor: '#A25524' }}>
          Set up automated reports
        </button>
      </div>
    </div>
  );
}
