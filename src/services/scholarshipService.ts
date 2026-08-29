// ── Scholarship Service — REAL API ────────────────────────────────────────────
// Justification: Replaces mock. Scholarship data from DB; eligibility from backend.
//                No UI change.
import { apiClient } from './api';
import type {
  Scholarship,
  EligibilityCheckRequest,
  EligibilityResult,
} from '@/types/scholarship';

export const scholarshipService = {
  async getAll(): Promise<Scholarship[]> {
    const res = await apiClient.get<{ success: boolean; data: { items: Scholarship[] } }>(
      '/api/v1/scholarships'
    );
    return res.data.data.items;
  },

  async checkEligibility(request: EligibilityCheckRequest): Promise<EligibilityResult[]> {
    const res = await apiClient.post<{ success: boolean; data: { results: EligibilityResult[] } }>(
      '/api/v1/scholarships/check-eligibility',
      request
    );
    return res.data.data.results;
  },
};
