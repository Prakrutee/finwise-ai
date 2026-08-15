// ── Analytics Service ─────────────────────────────────────────────────────────
import type {
  AnalyticsSummary,
  CategoryBreakdown,
  MonthlyTrendPoint,
  AIInsight,
} from '@/types/analytics';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const MOCK_SUMMARY: AnalyticsSummary = {
  currentMonthIncome: 45000,
  previousMonthIncome: 41000,
  incomeChange: 9.75,
  currentMonthExpenses: 27500,
  previousMonthExpenses: 25000,
  expensesChange: 10,
};

const MOCK_CATEGORY_BREAKDOWN: CategoryBreakdown[] = [
  { category: 'education', amount: 8800, percentage: 32, previousAmount: 8000 },
  { category: 'food', amount: 5000, percentage: 18.2, previousAmount: 3800 },
  { category: 'accommodation', amount: 8000, percentage: 29.1, previousAmount: 8000 },
  { category: 'transportation', amount: 1500, percentage: 5.5, previousAmount: 1400 },
  { category: 'shopping', amount: 2400, percentage: 8.7, previousAmount: 1740 },
  { category: 'entertainment', amount: 649, percentage: 2.4, previousAmount: 600 },
  { category: 'healthcare', amount: 1200, percentage: 4.4, previousAmount: 900 },
  { category: 'utilities', amount: 299, percentage: 1.1, previousAmount: 299 },
];

const MOCK_MONTHLY_TREND: MonthlyTrendPoint[] = [
  { month: 'Apr', income: 38000, expenses: 24000, savings: 7000 },
  { month: 'May', income: 40000, expenses: 25500, savings: 7500 },
  { month: 'Jun', income: 39500, expenses: 23000, savings: 8000 },
  { month: 'Jul', income: 41000, expenses: 25000, savings: 8500 },
  { month: 'Aug', income: 41000, expenses: 25000, savings: 8500 },
  { month: 'Sep', income: 45000, expenses: 27500, savings: 10000 },
];

const MOCK_INSIGHTS: AIInsight[] = [
  {
    id: 'ins1',
    type: 'warning',
    title: 'Shopping Spike Detected',
    message:
      'Your shopping expenses increased by 38% compared with your usual monthly pattern.',
    generatedAt: new Date().toISOString(),
  },
  {
    id: 'ins2',
    type: 'saving_insight',
    title: 'Improved Savings Rate',
    message:
      'Your savings rate improved to 22% this month — up from 20.7% last month. Keep it up!',
    generatedAt: new Date().toISOString(),
  },
  {
    id: 'ins3',
    type: 'spending_insight',
    title: 'Food Expenses Up',
    message:
      'Your food expenses increased by ₹1,200 compared with last month. This may include dining out.',
    generatedAt: new Date().toISOString(),
  },
  {
    id: 'ins4',
    type: 'recommendation',
    title: 'Transportation Stable',
    message:
      'Your transportation expenses have remained stable for the last three months. Good consistency.',
    generatedAt: new Date().toISOString(),
  },
];

export const analyticsService = {
  async getSummary(): Promise<AnalyticsSummary> {
    await delay(500);
    return MOCK_SUMMARY;
  },

  async getCategoryBreakdown(): Promise<CategoryBreakdown[]> {
    await delay(500);
    return MOCK_CATEGORY_BREAKDOWN;
  },

  async getMonthlyTrend(): Promise<MonthlyTrendPoint[]> {
    await delay(500);
    return MOCK_MONTHLY_TREND;
  },

  async getInsights(): Promise<AIInsight[]> {
    await delay(700);
    return MOCK_INSIGHTS;
  },
};
