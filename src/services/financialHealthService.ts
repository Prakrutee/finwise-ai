// ── Financial Health Service ──────────────────────────────────────────────────
// The backend calculates the authoritative health score.
import type { FinancialHealth } from '@/types/financialHealth';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const MOCK_HEALTH: FinancialHealth = {
  overallScore: 78,
  previousScore: 74,
  scoreChange: 4,
  metrics: {
    savingsRate: {
      label: 'Savings Rate',
      score: 82,
      weight: 0.25,
      description: 'You are saving 22% of your monthly income, above the recommended 20%.',
    },
    budgetAdherence: {
      label: 'Budget Adherence',
      score: 70,
      weight: 0.2,
      description: 'You exceeded your entertainment budget but stayed within most other categories.',
    },
    spendingStability: {
      label: 'Spending Stability',
      score: 75,
      weight: 0.15,
      description: 'Your spending patterns are reasonably stable month-over-month.',
    },
    debtBurden: {
      label: 'Debt Burden',
      score: 68,
      weight: 0.2,
      description: 'Your EMI-to-income ratio is 22.8%, which is within acceptable range.',
    },
    goalProgress: {
      label: 'Goal Progress',
      score: 80,
      weight: 0.1,
      description: 'You are on track with your emergency fund and laptop savings goals.',
    },
    emergencyReserve: {
      label: 'Emergency Reserve',
      score: 85,
      weight: 0.1,
      description: 'Your emergency fund currently covers about 3.5 months of essential expenses.',
    },
  },
  aiExplanation:
    'Your financial health score improved by 4 points this month. The main driver was your improved savings rate after your freelance income boosted your monthly earnings. Your debt burden score is slightly lower due to the active education loan EMI. Focus on reducing discretionary spending to further improve your budget adherence score.',
  generatedAt: new Date().toISOString(),
};

export const financialHealthService = {
  async get(): Promise<FinancialHealth> {
    await delay(700);
    return MOCK_HEALTH;
  },
};
