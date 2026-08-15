// ── Notifications Page (placeholder) ─────────────────────────────────────────
import { BellOff } from 'lucide-react';
import { FinancialCard } from '@/components/ui/FinancialCard';

const MOCK_NOTIFICATIONS = [
  { id: '1', icon: '⚠️', title: 'Entertainment budget exceeded', desc: 'You spent ₹649 against a ₹500 budget.', time: '2 hours ago', read: false },
  { id: '2', icon: '🏆', title: 'Scholarship deadline approaching', desc: 'Central Sector Scholarship deadline is in 15 days.', time: '1 day ago', read: false },
  { id: '3', icon: '💰', title: 'Income received', desc: '₹8,000 stipend credited to your account.', time: '3 days ago', read: true },
  { id: '4', icon: '📈', title: 'Financial health improved', desc: 'Your financial health score increased by 4 points.', time: '1 week ago', read: true },
];

export default function NotificationsPage() {
  const unread = MOCK_NOTIFICATIONS.filter(n => !n.read).length;

  return (
    <div className="space-y-5 fade-in max-w-2xl">
      <div className="flex items-start justify-between page-header">
        <div>
          <h2 className="page-title">Notifications</h2>
          <p className="page-subtitle">{unread} unread notification{unread !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn-secondary text-sm flex items-center gap-2">
          <BellOff className="w-4 h-4" /> Mark all read
        </button>
      </div>

      <FinancialCard title="Recent Notifications">
        <div className="space-y-1">
          {MOCK_NOTIFICATIONS.map((n) => (
            <div key={n.id} className={`flex items-start gap-3 p-3 rounded-xl transition-colors cursor-pointer
              ${n.read ? 'opacity-60' : 'bg-[#E8C9CF]/15 dark:bg-[#E8C9CF]/5'}`}>
              <span className="text-lg flex-shrink-0 mt-0.5">{n.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-[#063737] dark:text-[#E8C9CF]">{n.title}</p>
                  {!n.read && <span className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5" style={{ backgroundColor: '#A25524' }} />}
                </div>
                <p className="text-xs text-[#5C5C5C] dark:text-[#A0B0B0] mt-0.5">{n.desc}</p>
                <p className="text-[10px] text-[#9E9E9E] dark:text-[#6B8080] mt-1">{n.time}</p>
              </div>
            </div>
          ))}
        </div>
      </FinancialCard>

      <FinancialCard title="Notification Preferences">
        <div className="space-y-3">
          {[
            { label: 'Budget alerts', desc: 'When a budget reaches 80% or is exceeded' },
            { label: 'Scholarship deadlines', desc: '7 days before deadline' },
            { label: 'EMI reminders', desc: '3 days before EMI due date' },
            { label: 'Monthly summary', desc: 'Monthly financial health digest' },
          ].map(item => (
            <div key={item.label} className="flex items-center justify-between py-2 border-b border-[#EDE8E3] dark:border-white/10 last:border-0">
              <div>
                <p className="text-sm font-medium text-[#1A1A1A] dark:text-[#F0EEEC]">{item.label}</p>
                <p className="text-xs text-[#9E9E9E] dark:text-[#6B8080]">{item.desc}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-9 h-5 bg-[#EDE8E3] dark:bg-white/20 peer-checked:bg-[#A25524] rounded-full transition-colors" />
                <span className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow peer-checked:translate-x-4 transition-transform" />
              </label>
            </div>
          ))}
        </div>
      </FinancialCard>
    </div>
  );
}
