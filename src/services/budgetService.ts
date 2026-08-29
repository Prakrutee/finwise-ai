// ── Budget Service — REAL API ─────────────────────────────────────────────────
// Justification: Replaces mock data with backend CRUD. No UI change.
import { apiClient } from './api';
import type { Budget, CreateBudgetRequest } from '@/types/budget';

export const budgetService = {
  async getAll(month?: string): Promise<Budget[]> {
    const params = month ? { month } : {};
    const res = await apiClient.get<{ success: boolean; data: { items: Budget[] } }>(
      '/api/v1/budgets',
      { params }
    );
    return res.data.data.items;
  },

  async create(data: CreateBudgetRequest): Promise<Budget> {
    const res = await apiClient.post<{ success: boolean; data: Budget }>(
      '/api/v1/budgets',
      data
    );
    return res.data.data;
  },

  async update(id: string, data: Partial<CreateBudgetRequest>): Promise<Budget> {
    const res = await apiClient.patch<{ success: boolean; data: Budget }>(
      `/api/v1/budgets/${id}`,
      data
    );
    return res.data.data;
  },
};
