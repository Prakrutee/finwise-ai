// ── Income Service — REAL API ─────────────────────────────────────────────────
// Justification: Replaces mock with real aggregation from backend.
//                No UI change.
import { apiClient } from './api';
import type { IncomeSummary, DashboardSummary } from '@/types/income';

export const incomeService = {
  async getSummary(month?: string): Promise<IncomeSummary> {
    const params = month ? { month } : {};
    const res = await apiClient.get<{ success: boolean; data: IncomeSummary }>(
      '/api/v1/income/summary',
      { params }
    );
    return res.data.data;
  },

  async getDashboardSummary(): Promise<DashboardSummary> {
    const res = await apiClient.get<{ success: boolean; data: DashboardSummary }>(
      '/api/v1/dashboard/summary'
    );
    return res.data.data;
  },
};
