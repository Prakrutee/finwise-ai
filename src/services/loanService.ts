// ── Loan Service — REAL API ───────────────────────────────────────────────────
// Justification: Replaces mock. EMI/interest/repayment are backend-calculated.
//                No UI change — same Loan/LoanUsage interface.
import { apiClient } from './api';
import type { Loan, LoanUsage } from '@/types/loan';

export const loanService = {
  async getAll(): Promise<Loan[]> {
    const res = await apiClient.get<{ success: boolean; data: { items: Loan[] } }>(
      '/api/v1/loans'
    );
    return res.data.data.items;
  },

  async getById(id: string): Promise<Loan> {
    const res = await apiClient.get<{ success: boolean; data: Loan }>(`/api/v1/loans/${id}`);
    return res.data.data;
  },

  async getUsage(loanId: string): Promise<LoanUsage> {
    const res = await apiClient.get<{ success: boolean; data: LoanUsage }>(
      `/api/v1/loans/${loanId}/usage`
    );
    return res.data.data;
  },
};
