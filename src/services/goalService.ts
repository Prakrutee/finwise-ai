// ── Goal Service — REAL API ───────────────────────────────────────────────────
// Justification: Replaces mock. No UI change.
import { apiClient } from './api';
import type { Goal, CreateGoalRequest } from '@/types/goal';

export const goalService = {
  async getAll(): Promise<Goal[]> {
    const res = await apiClient.get<{ success: boolean; data: { items: Goal[] } }>(
      '/api/v1/goals'
    );
    return res.data.data.items;
  },

  async create(data: CreateGoalRequest): Promise<Goal> {
    const res = await apiClient.post<{ success: boolean; data: Goal }>(
      '/api/v1/goals',
      data
    );
    return res.data.data;
  },

  async update(id: string, data: Partial<CreateGoalRequest>): Promise<Goal> {
    const res = await apiClient.patch<{ success: boolean; data: Goal }>(
      `/api/v1/goals/${id}`,
      data
    );
    return res.data.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/goals/${id}`);
  },
};
