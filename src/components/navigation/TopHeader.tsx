// ── Top Header ─────────────────────────────────────────────────────────────────
import { Menu, Bell, Search, Sun, Moon } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import { useUIStore } from '@/store/uiStore';
import { useAuthStore } from '@/store/authStore';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard':        'Dashboard',
  '/transactions':     'Transactions',
  '/analytics':        'Analytics',
  '/budget':           'Budget',
  '/loan':             'Education Loan',
  '/loan/usage':       'Loan Usage',
  '/affordability':    'Affordability Checker',
  '/scholarships':     'Scholarships',
  '/income':           'Income & Expenses',
  '/savings-goals':    'Savings Goals',
  '/financial-health': 'Financial Health',
  '/ai-bot':           'AI Assistant',
  '/reports':          'Reports',
  '/notifications':    'Notifications',
  '/settings':         'Settings',
};

export default function TopHeader() {
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const theme = useUIStore((s) => s.theme);
  const toggleTheme = useUIStore((s) => s.toggleTheme);
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  const title = PAGE_TITLES[location.pathname] ?? 'FinWise AI';

  return (
    <header className="h-14 flex items-center px-4 gap-3 flex-shrink-0
      bg-white dark:bg-[#063737]
      border-b border-[#EDE8E3] dark:border-white/10
    ">
      {/* Mobile menu toggle */}
      <button
        onClick={toggleSidebar}
        className="lg:hidden p-1.5 rounded-lg hover:bg-[#F8F4F0] dark:hover:bg-white/10
          text-[#5C5C5C] dark:text-white/60 transition-colors"
        aria-label="Toggle navigation"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Page title */}
      <h1 className="text-sm font-semibold text-[#063737] dark:text-[#E8C9CF] flex-1 truncate">
        {title}
      </h1>

      {/* Search — desktop only */}
      <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl
        bg-[#F8F4F0] dark:bg-white/10
        border border-[#EDE8E3] dark:border-white/10
        text-[#9E9E9E] dark:text-white/40 text-sm w-52 cursor-pointer
        hover:border-[#A25524] transition-colors"
      >
        <Search className="w-3.5 h-3.5 flex-shrink-0" aria-hidden />
        <span className="text-xs truncate">Search anything...</span>
      </div>

      {/* Theme toggle — desktop */}
      <button
        onClick={toggleTheme}
        className="hidden md:flex p-1.5 rounded-lg
          hover:bg-[#F8F4F0] dark:hover:bg-white/10
          text-[#5C5C5C] dark:text-white/60 transition-colors"
        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {theme === 'dark'
          ? <Sun className="w-4 h-4" aria-hidden />
          : <Moon className="w-4 h-4" aria-hidden />
        }
      </button>

      {/* Notifications */}
      <Link
        to="/notifications"
        className="relative p-1.5 rounded-lg
          hover:bg-[#F8F4F0] dark:hover:bg-white/10
          text-[#5C5C5C] dark:text-white/60 transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-4 h-4" />
        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#A25524]" aria-hidden />
      </Link>

      {/* User avatar */}
      {user && (
        <Link
          to="/settings"
          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold
            text-white flex-shrink-0 hover:opacity-80 transition-opacity"
          style={{ backgroundColor: '#A25524' }}
          aria-label="Profile settings"
        >
          {user.name.charAt(0).toUpperCase()}
        </Link>
      )}
    </header>
  );
}
