// ── Goals Service ─────────────────────────────────────────────────────────────
import type { Goal, CreateGoalRequest } from '@/types/goal';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

let MOCK_GOALS: Goal[] = [
  {
    id: 'g1',
    name: 'Emergency Fund',
    category: 'emergency_fund',
    targetAmount: 50000,
    currentAmount: 32000,
    deadline: '2025-03-31',
    monthlyContribution: 3000,
    status: 'active',
  },
  {
    id: 'g2',
    name: 'New Laptop',
    category: 'laptop',
    targetAmount: 70000,
    currentAmount: 28000,
    deadline: '2025-06-30',
    monthlyContribution: 5000,
    status: 'active',
  },
  {
    id: 'g3',
    name: 'Goa Trip',
    category: 'travel',
    targetAmount: 20000,
    currentAmount: 12000,
    deadline: '2024-12-31',
    monthlyContribution: 2000,
    status: 'active',
  },
  {
    id: 'g4',
    name: 'Online Certification',
    category: 'education',
    targetAmount: 15000,
    currentAmount: 15000,
    deadline: '2024-08-31',
    monthlyContribution: 0,
    status: 'completed',
  },
];

export const goalService = {
  async getAll(): Promise<Goal[]> {
    await delay(500);
    return MOCK_GOALS;
  },

  async create(data: CreateGoalRequest): Promise<Goal> {
    await delay(600);
    const goal: Goal = { id: `g${Date.now()}`, ...data, status: 'active' };
    MOCK_GOALS = [...MOCK_GOALS, goal];
    return goal;
  },

  async update(id: string, data: Partial<CreateGoalRequest>): Promise<Goal> {
    await delay(600);
    MOCK_GOALS = MOCK_GOALS.map((g) => (g.id === id ? { ...g, ...data } : g));
    return MOCK_GOALS.find((g) => g.id === id)!;
  },

  async delete(id: string): Promise<void> {
    await delay(400);
    MOCK_GOALS = MOCK_GOALS.filter((g) => g.id !== id);
  },
};
