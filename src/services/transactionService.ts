// ── Transaction Service — REAL API ────────────────────────────────────────────
// Justification: Replaces mock in-memory array with backend CRUD calls.
//                No UI change — same interface contract as the mock.
import { apiClient } from './api';
import type {
  Transaction,
  TransactionFilters,
  CreateTransactionRequest,
} from '@/types/transaction';

export const transactionService = {
  async getAll(filters?: TransactionFilters): Promise<Transaction[]> {
    const params: Record<string, string> = {};
    if (filters?.search)   params.search = filters.search;
    if (filters?.category) params.category = filters.category;
    if (filters?.type)     params.type = filters.type;
    if (filters?.dateFrom) params.dateFrom = filters.dateFrom;
    if (filters?.dateTo)   params.dateTo = filters.dateTo;
    if (filters?.loanId)   params.loanId = filters.loanId;
    params.limit = '200'; // fetch up to 200; page controls are in the UI

    const res = await apiClient.get<{ success: boolean; data: { items: Transaction[] } }>(
      '/api/v1/transactions',
      { params }
    );
    return res.data.data.items;
  },

  async create(data: CreateTransactionRequest): Promise<Transaction> {
    const res = await apiClient.post<{ success: boolean; data: Transaction }>(
      '/api/v1/transactions',
      data
    );
    return res.data.data;
  },

  async delete(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/transactions/${id}`);
  },
};
