// ── Income Service ────────────────────────────────────────────────────────────
import type { IncomeSummary, DashboardSummary } from '@/types/income';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const MOCK_INCOME_SUMMARY: IncomeSummary = {
  monthlyIncome: 45000,
  essentialExpenses: 20000,
  discretionaryExpenses: 8000,
  savings: 7000,
  remaining: 10000,
  incomeSources: [
    { id: 'is1', type: 'stipend', label: 'Research Stipend', amount: 8000, month: '2024-09' },
    { id: 'is2', type: 'allowance', label: 'Family Allowance', amount: 20000, month: '2024-09' },
    { id: 'is3', type: 'freelance', label: 'Freelance Project', amount: 5000, month: '2024-09' },
    { id: 'is4', type: 'scholarship', label: 'PM Scholarship', amount: 12000, month: '2024-09' },
  ],
};

const MOCK_DASHBOARD: DashboardSummary = {
  monthlyIncome: 45000,
  totalExpenses: 27500,
  remainingBalance: 17500,
  currentSavings: 85000,
  activeLoans: 1,
  savingsGoalProgress: 55,
  financialHealthScore: 78,
  userName: 'Jatin Sharma',
};

export const incomeService = {
  async getSummary(): Promise<IncomeSummary> {
    await delay(500);
    return MOCK_INCOME_SUMMARY;
  },

  async getDashboardSummary(): Promise<DashboardSummary> {
    await delay(400);
    return MOCK_DASHBOARD;
  },
};
