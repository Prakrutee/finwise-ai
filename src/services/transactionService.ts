// ── Transaction Service ───────────────────────────────────────────────────────
// Replace mock data with apiClient calls when backend is ready.
import type {
  Transaction,
  TransactionFilters,
  CreateTransactionRequest,
} from '@/types/transaction';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 't1',
    date: '2024-09-01',
    description: 'College Semester Fee',
    category: 'education',
    amount: 45000,
    type: 'loan',
    paymentMethod: 'bank_transfer',
    source: 'Education Loan',
    loanId: 'loan1',
  },
  {
    id: 't2',
    date: '2024-09-05',
    description: 'Monthly Stipend',
    category: 'personal',
    amount: 8000,
    type: 'income',
    paymentMethod: 'bank_transfer',
    source: 'Research Stipend',
  },
  {
    id: 't3',
    date: '2024-09-07',
    description: 'Grocery & Food',
    category: 'food',
    amount: 3200,
    type: 'expense',
    paymentMethod: 'upi',
  },
  {
    id: 't4',
    date: '2024-09-10',
    description: 'Metro Card Recharge',
    category: 'transportation',
    amount: 500,
    type: 'expense',
    paymentMethod: 'upi',
  },
  {
    id: 't5',
    date: '2024-09-12',
    description: 'Textbooks & Study Materials',
    category: 'education',
    amount: 2800,
    type: 'expense',
    paymentMethod: 'card',
    loanId: 'loan1',
  },
  {
    id: 't6',
    date: '2024-09-15',
    description: 'Hostel Rent',
    category: 'accommodation',
    amount: 8000,
    type: 'expense',
    paymentMethod: 'bank_transfer',
    loanId: 'loan1',
  },
  {
    id: 't7',
    date: '2024-09-18',
    description: 'Online Grocery',
    category: 'food',
    amount: 1800,
    type: 'expense',
    paymentMethod: 'upi',
  },
  {
    id: 't8',
    date: '2024-09-20',
    description: 'Emergency Medical',
    category: 'healthcare',
    amount: 1200,
    type: 'expense',
    paymentMethod: 'card',
  },
  {
    id: 't9',
    date: '2024-09-22',
    description: 'Freelance Project',
    category: 'personal',
    amount: 5000,
    type: 'income',
    paymentMethod: 'bank_transfer',
    source: 'Freelance',
  },
  {
    id: 't10',
    date: '2024-09-25',
    description: 'Amazon Shopping',
    category: 'shopping',
    amount: 2400,
    type: 'expense',
    paymentMethod: 'card',
  },
  {
    id: 't11',
    date: '2024-09-27',
    description: 'Savings Transfer',
    category: 'personal',
    amount: 7000,
    type: 'savings',
    paymentMethod: 'bank_transfer',
  },
  {
    id: 't12',
    date: '2024-09-28',
    description: 'Mobile Recharge',
    category: 'utilities',
    amount: 299,
    type: 'expense',
    paymentMethod: 'upi',
  },
  {
    id: 't13',
    date: '2024-09-29',
    description: 'Netflix Subscription',
    category: 'entertainment',
    amount: 649,
    type: 'expense',
    paymentMethod: 'card',
  },
  {
    id: 't14',
    date: '2024-09-30',
    description: 'PM Scholarship',
    category: 'education',
    amount: 12000,
    type: 'scholarship',
    paymentMethod: 'bank_transfer',
    source: 'Government Scholarship',
    scholarshipId: 'sc1',
  },
];

let transactions = [...MOCK_TRANSACTIONS];

export const transactionService = {
  async getAll(filters?: TransactionFilters): Promise<Transaction[]> {
    await delay(500);
    let result = [...transactions];

    if (filters?.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category.includes(q)
      );
    }
    if (filters?.category) {
      result = result.filter((t) => t.category === filters.category);
    }
    if (filters?.type) {
      result = result.filter((t) => t.type === filters.type);
    }
    if (filters?.dateFrom) {
      result = result.filter((t) => t.date >= filters.dateFrom!);
    }
    if (filters?.dateTo) {
      result = result.filter((t) => t.date <= filters.dateTo!);
    }
    if (filters?.loanId) {
      result = result.filter((t) => t.loanId === filters.loanId);
    }

    return result.sort((a, b) => b.date.localeCompare(a.date));
  },

  async create(data: CreateTransactionRequest): Promise<Transaction> {
    await delay(600);
    const newTx: Transaction = {
      ...data,
      id: `t${Date.now()}`,
    };
    transactions = [newTx, ...transactions];
    return newTx;
  },

  async delete(id: string): Promise<void> {
    await delay(400);
    transactions = transactions.filter((t) => t.id !== id);
  },
};
