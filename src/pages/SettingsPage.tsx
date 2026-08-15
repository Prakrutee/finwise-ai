// ── Settings Page ─────────────────────────────────────────────────────────────
import { User, Shield, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/authService';
import { FinancialCard } from '@/components/ui/FinancialCard';

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await authService.logout();
    clearAuth();
    navigate('/login', { replace: true });
  };

  return (
    <div className="space-y-6 fade-in max-w-2xl">
      <div className="page-header">
        <h2 className="page-title">Settings</h2>
        <p className="page-subtitle">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <FinancialCard title="Profile">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-14 h-14 rounded-full bg-[#A25524] flex items-center justify-center text-xl font-bold text-white flex-shrink-0">
            {user?.name.charAt(0).toUpperCase() ?? '?'}
          </div>
          <div>
            <p className="font-semibold text-[#063737] dark:text-[#E8C9CF]">{user?.name ?? 'User'}</p>
            <p className="text-sm text-[#9E9E9E] dark:text-[#6B8080]">{user?.email ?? ''}</p>
          </div>
        </div>
        <div className="space-y-3">
          {[
            { label: 'Full Name', value: user?.name ?? '', icon: User },
            { label: 'Email', value: user?.email ?? '', icon: User },
          ].map((f) => (
            <div key={f.label}>
              <label className="label">{f.label}</label>
              <input type="text" defaultValue={f.value} className="input" readOnly />
            </div>
          ))}
          <p className="text-xs text-[#9E9E9E] dark:text-[#6B8080]">
            Profile editing will be available once the backend is connected.
          </p>
        </div>
      </FinancialCard>

      {/* Notifications */}
      <FinancialCard title="Notifications">
        <div className="space-y-1">
          {[
            { label: 'Budget alerts', description: 'Notify when a budget category exceeds 80%' },
            { label: 'Scholarship deadlines', description: 'Remind 7 days before scholarship deadlines' },
            { label: 'Monthly summary', description: 'Monthly financial summary digest' },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between py-2.5 border-b border-[#EDE8E3] dark:border-white/10 last:border-0">
              <div>
                <p className="text-sm font-medium text-[#063737] dark:text-[#E8C9CF]">{item.label}</p>
                <p className="text-xs text-[#9E9E9E] dark:text-[#6B8080]">{item.description}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer flex-shrink-0" aria-label={`Toggle ${item.label}`}>
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-9 h-5 bg-[#EDE8E3] dark:bg-white/20 peer-checked:bg-[#A25524] rounded-full transition-colors" />
                <span className="absolute left-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow peer-checked:translate-x-4 transition-transform" />
              </label>
            </div>
          ))}
        </div>
      </FinancialCard>

      {/* Security */}
      <FinancialCard title="Security">
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <Shield className="w-4 h-4 text-[#5C5C5C] dark:text-[#A0B0B0]" aria-hidden />
              <div>
                <p className="text-sm font-medium text-[#063737] dark:text-[#E8C9CF]">Password</p>
                <p className="text-xs text-[#9E9E9E] dark:text-[#6B8080]">Change your account password</p>
              </div>
            </div>
            <button className="btn-secondary text-xs">Change</button>
          </div>
          <p className="text-xs text-[#9E9E9E] dark:text-[#6B8080]">
            Your session token is stored only for the current browser session and is cleared when you close the tab.
          </p>
        </div>
      </FinancialCard>

      {/* App Info */}
      <FinancialCard title="About">
        <div className="space-y-2">
          <div className="flex justify-between items-center py-2 border-b border-[#EDE8E3] dark:border-white/10">
            <span className="text-sm text-[#5C5C5C] dark:text-[#A0B0B0]">Application</span>
            <span className="text-sm font-medium text-[#063737] dark:text-[#E8C9CF]">FinWise AI</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-[#EDE8E3] dark:border-white/10">
            <span className="text-sm text-[#5C5C5C] dark:text-[#A0B0B0]">Version</span>
            <span className="text-sm font-medium text-[#063737] dark:text-[#E8C9CF]">0.1.0</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-sm text-[#5C5C5C] dark:text-[#A0B0B0]">Backend status</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">
              Mock Mode
            </span>
          </div>
          <p className="text-xs text-[#9E9E9E] dark:text-[#6B8080] mt-1">
            Currently running with mock data. Connect the FastAPI backend to use live data.
          </p>
        </div>
      </FinancialCard>

      {/* Account Actions */}
      <div className="card border-red-200 dark:border-red-700/30 dark:bg-red-900/5">
        <h3 className="text-sm font-semibold text-red-700 dark:text-red-400 mb-3">Account Actions</h3>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 font-medium hover:text-red-800 dark:hover:text-red-300 transition-colors"
        >
          <LogOut className="w-4 h-4" aria-hidden /> Sign out of FinWise AI
        </button>
      </div>
    </div>
  );
}
