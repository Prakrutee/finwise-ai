// ── Budget Service ────────────────────────────────────────────────────────────
import type { Budget, CreateBudgetRequest } from '@/types/budget';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

let MOCK_BUDGETS: Budget[] = [
  { id: 'b1', category: 'food', budgetAmount: 6000, spentAmount: 4500, month: '2024-09', status: 'normal' },
  { id: 'b2', category: 'shopping', budgetAmount: 3000, spentAmount: 2400, month: '2024-09', status: 'near_limit' },
  { id: 'b3', category: 'transportation', budgetAmount: 2000, spentAmount: 1500, month: '2024-09', status: 'normal' },
  { id: 'b4', category: 'entertainment', budgetAmount: 500, spentAmount: 649, month: '2024-09', status: 'exceeded' },
  { id: 'b5', category: 'healthcare', budgetAmount: 2000, spentAmount: 1200, month: '2024-09', status: 'normal' },
  { id: 'b6', category: 'accommodation', budgetAmount: 8000, spentAmount: 8000, month: '2024-09', status: 'near_limit' },
  { id: 'b7', category: 'education', budgetAmount: 10000, spentAmount: 8800, month: '2024-09', status: 'near_limit' },
  { id: 'b8', category: 'utilities', budgetAmount: 500, spentAmount: 299, month: '2024-09', status: 'normal' },
];

function deriveStatus(spent: number, budget: number): Budget['status'] {
  const ratio = spent / budget;
  if (ratio >= 1) return 'exceeded';
  if (ratio >= 0.8) return 'near_limit';
  return 'normal';
}

export const budgetService = {
  async getAll(month?: string): Promise<Budget[]> {
    await delay(500);
    const m = month ?? '2024-09';
    return MOCK_BUDGETS.filter((b) => b.month === m);
  },

  async create(data: CreateBudgetRequest): Promise<Budget> {
    await delay(600);
    const budget: Budget = {
      id: `b${Date.now()}`,
      ...data,
      spentAmount: 0,
      status: 'normal',
    };
    MOCK_BUDGETS = [...MOCK_BUDGETS, budget];
    return budget;
  },

  async update(id: string, data: Partial<CreateBudgetRequest>): Promise<Budget> {
    await delay(600);
    MOCK_BUDGETS = MOCK_BUDGETS.map((b) => {
      if (b.id !== id) return b;
      const updated = { ...b, ...data };
      updated.status = deriveStatus(updated.spentAmount, updated.budgetAmount);
      return updated;
    });
    return MOCK_BUDGETS.find((b) => b.id === id)!;
  },
};
