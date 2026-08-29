// ── Analytics Service — REAL API ──────────────────────────────────────────────
// Justification: Replaces mock. All analytics are server-computed. No UI change.
import { apiClient } from './api';
import type {
  AnalyticsSummary,
  CategoryBreakdown,
  MonthlyTrendPoint,
  AIInsight,
} from '@/types/analytics';

export const analyticsService = {
  async getSummary(): Promise<AnalyticsSummary> {
    const res = await apiClient.get<{ success: boolean; data: AnalyticsSummary }>(
      '/api/v1/analytics/summary'
    );
    return res.data.data;
  },

  async getCategoryBreakdown(month?: string): Promise<CategoryBreakdown[]> {
    const params = month ? { month } : {};
    const res = await apiClient.get<{ success: boolean; data: { items: CategoryBreakdown[] } }>(
      '/api/v1/analytics/category-breakdown',
      { params }
    );
    return res.data.data.items;
  },

  async getMonthlyTrend(months = 6): Promise<MonthlyTrendPoint[]> {
    const res = await apiClient.get<{ success: boolean; data: { items: MonthlyTrendPoint[] } }>(
      '/api/v1/analytics/monthly-trend',
      { params: { months } }
    );
    return res.data.data.items;
  },

  async getInsights(): Promise<AIInsight[]> {
    const res = await apiClient.get<{ success: boolean; data: { items: AIInsight[] } }>(
      '/api/v1/analytics/insights'
    );
    return res.data.data.items;
  },
};
