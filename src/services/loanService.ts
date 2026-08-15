// ── Loan Service ──────────────────────────────────────────────────────────────
// All financial values (EMI, interest, total repayment) come from the backend.
// This mock provides representative data that mirrors the backend contract.
import type { Loan, LoanUsage } from '@/types/loan';

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

const MOCK_LOANS: Loan[] = [
  {
    id: 'loan1',
    name: 'SBI Education Loan',
    principalAmount: 500000,
    amountUsed: 320000,
    remainingLoan: 180000,
    interestRate: 8.5,
    tenureMonths: 60,
    emi: 10250,          // backend-calculated
    totalRepayment: 615000, // backend-calculated
    totalInterest: 115000,  // backend-calculated
    loanStartDate: '2024-07-01',
    repaymentStartDate: '2026-07-01',
    status: 'active',
  },
];

const MOCK_LOAN_USAGE: LoanUsage = {
  loanId: 'loan1',
  totalUsed: 320000,
  breakdown: [
    { category: 'Education Fees', amount: 200000, percentage: 62.5 },
    { category: 'Accommodation', amount: 50000, percentage: 15.6 },
    { category: 'Food', amount: 25000, percentage: 7.8 },
    { category: 'Books & Study Materials', amount: 22000, percentage: 6.9 },
    { category: 'Transportation', amount: 12000, percentage: 3.75 },
    { category: 'Healthcare', amount: 6000, percentage: 1.875 },
    { category: 'Personal', amount: 5000, percentage: 1.5625 },
  ],
  aiExplanation:
    'Your education loan is primarily being used for education fees, which represents approximately 63% of the amount used. Accommodation accounts for 16%, which is reasonable for on-campus housing. Food and books together make up around 15% — consistent with typical student spending patterns.',
};

export const loanService = {
  async getAll(): Promise<Loan[]> {
    await delay(500);
    return MOCK_LOANS;
  },

  async getById(id: string): Promise<Loan> {
    await delay(400);
    const loan = MOCK_LOANS.find((l) => l.id === id);
    if (!loan) throw new Error('Loan not found');
    return loan;
  },

  async getUsage(loanId: string): Promise<LoanUsage> {
    await delay(600);
    if (loanId !== 'loan1') throw new Error('Loan usage not found');
    return MOCK_LOAN_USAGE;
  },
};
