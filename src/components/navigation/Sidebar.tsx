// ── Sidebar Navigation ─────────────────────────────────────────────────────────
import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ArrowLeftRight, BarChart3, Wallet, GraduationCap,
  Calculator, Award, PiggyBank, HeartPulse, Bot, Settings, LogOut,
  X, TrendingUp, ChevronLeft, ChevronRight, Sun, Moon, FileText,
} from 'lucide-react';
import { cn } from '@/utils/helpers';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { authService } from '@/services/authService';

interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  badge?: string;
}

const NAV_SECTIONS: { heading?: string; items: NavItem[] }[] = [
  {
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-[17px] h-[17px]" /> },
    ],
  },
  {
    heading: 'Finance',
    items: [
      { to: '/transactions',     label: 'Transactions',      icon: <ArrowLeftRight className="w-[17px] h-[17px]" /> },
      { to: '/budget',           label: 'Budget',            icon: <Wallet className="w-[17px] h-[17px]" /> },
      { to: '/income',           label: 'Income & Expenses', icon: <TrendingUp className="w-[17px] h-[17px]" /> },
      { to: '/analytics',        label: 'Analytics',         icon: <BarChart3 className="w-[17px] h-[17px]" /> },
    ],
  },
  {
    heading: 'Planning',
    items: [
      { to: '/loan',             label: 'Education Loan',    icon: <GraduationCap className="w-[17px] h-[17px]" /> },
      { to: '/scholarships',     label: 'Scholarships',      icon: <Award className="w-[17px] h-[17px]" /> },
      { to: '/savings-goals',    label: 'Savings Goals',     icon: <PiggyBank className="w-[17px] h-[17px]" /> },
      { to: '/affordability',    label: 'Affordability',     icon: <Calculator className="w-[17px] h-[17px]" /> },
      { to: '/financial-health', label: 'Financial Health',  icon: <HeartPulse className="w-[17px] h-[17px]" /> },
    ],
  },
  {
    heading: 'Tools',
    items: [
      { to: '/reports',          label: 'Reports',           icon: <FileText className="w-[17px] h-[17px]" /> },
      { to: '/ai-bot',           label: 'AI Assistant',      icon: <Bot className="w-[17px] h-[17px]" /> },
    ],
  },
];

interface SidebarProps { mobile?: boolean }

export default function Sidebar({ mobile }: SidebarProps) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen);
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggleSidebarCollapsed = useUIStore((s) => s.toggleSidebarCollapsed);
  const theme = useUIStore((s) => s.theme);
  const toggleTheme = useUIStore((s) => s.toggleTheme);

  const handleLogout = async () => {
    await authService.logout();
    clearAuth();
    navigate('/login', { replace: true });
  };

  const collapsed = !mobile && sidebarCollapsed;

  return (
    <nav
      className={cn(
        'h-full flex flex-col transition-all duration-200',
        'bg-[#063737] text-white',
      )}
      aria-label="Main navigation"
    >
      {/* ── Logo ─────────────────────────────────────────────────── */}
      <div className={cn(
        'flex items-center border-b border-white/10',
        collapsed ? 'px-3 py-4 justify-center' : 'px-4 py-4 justify-between',
      )}>
        {!collapsed && (
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: '#A25524' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"
                strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                <polyline points="16 7 22 7 22 13" />
              </svg>
            </div>
            <span className="font-bold text-[15px] tracking-tight truncate">
              FinWise <span style={{ color: '#E8C9CF' }}>AI</span>
            </span>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: '#A25524' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
              <polyline points="16 7 22 7 22 13" />
            </svg>
          </div>
        )}
        {mobile ? (
          <button
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors ml-auto"
            aria-label="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          !collapsed && (
            <button
              onClick={toggleSidebarCollapsed}
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="w-4 h-4 text-white/50" />
            </button>
          )
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && !mobile && (
        <button
          onClick={toggleSidebarCollapsed}
          className="mx-auto mt-2 p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          aria-label="Expand sidebar"
        >
          <ChevronRight className="w-4 h-4 text-white/50" />
        </button>
      )}

      {/* ── Nav items ─────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto py-3 px-2 space-y-4">
        {NAV_SECTIONS.map((section, si) => (
          <div key={si}>
            {section.heading && !collapsed && (
              <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-widest"
                style={{ color: '#4A8080' }}>
                {section.heading}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={() => mobile && setSidebarOpen(false)}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) => cn(
                      'flex items-center gap-3 rounded-xl text-sm font-medium transition-all duration-150',
                      collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5',
                      isActive
                        ? 'bg-[#A25524] text-white'
                        : 'text-white/60 hover:bg-white/10 hover:text-white',
                    )}
                  >
                    <span className="flex-shrink-0">{item.icon}</span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                    {!collapsed && item.badge && (
                      <span className="ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                        style={{ backgroundColor: '#A25524', color: 'white' }}>
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* ── Bottom section ────────────────────────────────────────── */}
      <div className={cn(
        'border-t border-white/10 py-3 px-2 space-y-1',
      )}>
        {/* Settings */}
        <NavLink
          to="/settings"
          onClick={() => mobile && setSidebarOpen(false)}
          title={collapsed ? 'Settings' : undefined}
          className={({ isActive }) => cn(
            'flex items-center gap-3 rounded-xl text-sm font-medium transition-all duration-150 w-full',
            collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5',
            isActive
              ? 'bg-[#A25524] text-white'
              : 'text-white/60 hover:bg-white/10 hover:text-white',
          )}
        >
          <Settings className="w-[17px] h-[17px] flex-shrink-0" />
          {!collapsed && <span>Settings</span>}
        </NavLink>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          title={collapsed ? (theme === 'dark' ? 'Light mode' : 'Dark mode') : undefined}
          className={cn(
            'flex items-center gap-3 rounded-xl text-sm font-medium transition-all duration-150 w-full',
            'text-white/60 hover:bg-white/10 hover:text-white',
            collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5',
          )}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark'
            ? <Sun className="w-[17px] h-[17px] flex-shrink-0" aria-hidden />
            : <Moon className="w-[17px] h-[17px] flex-shrink-0" aria-hidden />
          }
          {!collapsed && <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>}
        </button>

        {/* Logout */}
        <button
          onClick={handleLogout}
          title={collapsed ? 'Sign out' : undefined}
          className={cn(
            'flex items-center gap-3 rounded-xl text-sm font-medium transition-all duration-150 w-full',
            'text-white/60 hover:bg-white/10 hover:text-white',
            collapsed ? 'justify-center px-2 py-2.5' : 'px-3 py-2.5',
          )}
        >
          <LogOut className="w-[17px] h-[17px] flex-shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </button>

        {/* User profile */}
        {!collapsed && user && (
          <div className="mt-2 pt-3 border-t border-white/10 flex items-center gap-3 px-3 pb-1">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ backgroundColor: '#A25524' }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold truncate">{user.name}</p>
              <p className="text-[10px] truncate" style={{ color: '#4A8080' }}>{user.email}</p>
            </div>
          </div>
        )}
        {collapsed && user && (
          <div className="mt-2 pt-3 border-t border-white/10 flex justify-center pb-1">
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ backgroundColor: '#A25524' }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
