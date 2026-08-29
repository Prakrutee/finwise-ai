// ── Affordability Service — REAL API ──────────────────────────────────────────
// Justification: Backend performs ALL calculations. No UI change.
import { apiClient } from './api';
import type {
  AffordabilityCheckRequest,
  AffordabilityResult,
  AffordabilityRecord,
} from '@/types/affordability';

export const affordabilityService = {
  async check(request: AffordabilityCheckRequest): Promise<AffordabilityResult> {
    const res = await apiClient.post<{ success: boolean; data: AffordabilityResult }>(
      '/api/v1/affordability/check',
      request
    );
    return res.data.data;
  },

  async getHistory(): Promise<AffordabilityRecord[]> {
    const res = await apiClient.get<{ success: boolean; data: { items: AffordabilityRecord[] } }>(
      '/api/v1/affordability/history'
    );
    return res.data.data.items;
  },

  async getRecord(id: string): Promise<AffordabilityRecord> {
    const res = await apiClient.get<{ success: boolean; data: AffordabilityRecord }>(
      `/api/v1/affordability/history/${id}`
    );
    return res.data.data;
  },
};
