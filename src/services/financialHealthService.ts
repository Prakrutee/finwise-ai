// ── Financial Health Service — REAL API ───────────────────────────────────────
// Justification: Replaces mock. Score computed server-side. No UI change.
import { apiClient } from './api';
import type { FinancialHealth } from '@/types/financialHealth';

export const financialHealthService = {
  async get(): Promise<FinancialHealth> {
    const res = await apiClient.get<{ success: boolean; data: FinancialHealth }>(
      '/api/v1/financial-health'
    );
    return res.data.data;
  },
};
