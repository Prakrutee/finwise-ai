// ── Affordability Service ─────────────────────────────────────────────────────
// The backend affordability engine does ALL calculations.
// Frontend sends input, displays result.
import type {
  AffordabilityCheckRequest,
  AffordabilityResult,
  AffordabilityRecord,
} from '@/types/affordability';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

let MOCK_HISTORY: AffordabilityRecord[] = [
  {
    id: 'aff1',
    itemName: 'Headphones (Sony WH-1000XM5)',
    itemPrice: 8000,
    category: 'shopping',
    isRecurring: false,
    date: '2024-09-10',
    recommendation: 'proceed_with_caution',
    result: {
      recommendation: 'proceed_with_caution',
      itemPrice: 8000,
      availableBalance: 17500,
      expectedMonthlyExpenses: 27500,
      upcomingObligations: 10250,
      savingsGoalContribution: 7000,
      estimatedDisposableAmount: 5250,
      aiExplanation:
        'You can technically afford this purchase, but it would consume 46% of your estimated disposable amount this month. With your upcoming EMI and savings goals, you should proceed with caution. Consider buying next month when your freelance income normalizes.',
    },
  },
  {
    id: 'aff2',
    itemName: 'Gaming Laptop (₹55,000)',
    itemPrice: 55000,
    category: 'shopping',
    isRecurring: false,
    date: '2024-09-05',
    recommendation: 'not_recommended',
    result: {
      recommendation: 'not_recommended',
      itemPrice: 55000,
      availableBalance: 17500,
      expectedMonthlyExpenses: 27500,
      upcomingObligations: 10250,
      savingsGoalContribution: 7000,
      estimatedDisposableAmount: 5250,
      aiExplanation:
        'This purchase exceeds your estimated disposable amount by more than 10x. With active loan EMI obligations and savings goals, this is not recommended at this time. Consider your laptop savings goal which currently has ₹28,000 — you are 40% of the way there.',
    },
  },
  {
    id: 'aff3',
    itemName: 'Data Structures Course',
    itemPrice: 3000,
    category: 'education',
    isRecurring: false,
    date: '2024-08-28',
    recommendation: 'comfortable',
    result: {
      recommendation: 'comfortable',
      itemPrice: 3000,
      availableBalance: 17500,
      expectedMonthlyExpenses: 27500,
      upcomingObligations: 10250,
      savingsGoalContribution: 7000,
      estimatedDisposableAmount: 5250,
      aiExplanation:
        'This is comfortably within your budget. At ₹3,000, this represents only 57% of your estimated disposable amount and falls under education — which is a high-priority category aligned with your goals.',
    },
  },
];

export const affordabilityService = {
  async check(request: AffordabilityCheckRequest): Promise<AffordabilityResult> {
    await delay(1000);
    // Mock backend calculation — replace with real API call
    const disposable = 5250;
    const ratio = request.itemPrice / disposable;

    let recommendation: AffordabilityResult['recommendation'];
    if (ratio <= 0.5) recommendation = 'comfortable';
    else if (ratio <= 1.5) recommendation = 'proceed_with_caution';
    else recommendation = 'not_recommended';

    const result: AffordabilityResult = {
      recommendation,
      itemPrice: request.itemPrice,
      availableBalance: 17500,
      expectedMonthlyExpenses: 27500,
      upcomingObligations: 10250,
      savingsGoalContribution: 7000,
      estimatedDisposableAmount: disposable,
      aiExplanation:
        recommendation === 'comfortable'
          ? `This purchase is comfortably within your budget. At ₹${request.itemPrice.toLocaleString('en-IN')}, it represents ${Math.round(ratio * 100)}% of your estimated disposable amount this month.`
          : recommendation === 'proceed_with_caution'
          ? `You can afford this, but it would consume a significant portion of your disposable income. Consider your upcoming EMI and savings goals before proceeding.`
          : `This purchase exceeds your estimated disposable amount. With active financial obligations, this is not recommended right now.`,
    };

    // Save to history
    const record: AffordabilityRecord = {
      id: `aff${Date.now()}`,
      ...request,
      date: new Date().toISOString().split('T')[0],
      recommendation,
      result,
    };
    MOCK_HISTORY = [record, ...MOCK_HISTORY];

    return result;
  },

  async getHistory(): Promise<AffordabilityRecord[]> {
    await delay(500);
    return MOCK_HISTORY;
  },

  async getRecord(id: string): Promise<AffordabilityRecord> {
    await delay(300);
    const record = MOCK_HISTORY.find((r) => r.id === id);
    if (!record) throw new Error('Record not found');
    return record;
  },
};
