// ── AI Service — REAL API ─────────────────────────────────────────────────────
// Justification: Replaces mock intent matcher with real backend AI chat.
//                No UI change — same AIChatRequest/AIChatResponse contract.
import { apiClient } from './api';
import type { AIChatRequest, AIChatResponse, Conversation } from '@/types/ai';

export const aiService = {
  async chat(request: AIChatRequest): Promise<AIChatResponse> {
    const res = await apiClient.post<{
      success: boolean;
      data: {
        message: string;
        conversationId: string;
        intent?: string;
        disclaimer?: string;
        messageId: string;
        timestamp: string;
      };
    }>('/api/v1/ai/chat', request);

    const { message, conversationId, intent, disclaimer } = res.data.data;
    return { message, intent, disclaimer, conversationId } as AIChatResponse & { conversationId: string };
  },

  async getConversations(): Promise<Conversation[]> {
    const res = await apiClient.get<{ success: boolean; data: { items: Conversation[] } }>(
      '/api/v1/ai/conversations'
    );
    return res.data.data.items;
  },

  async deleteConversation(id: string): Promise<void> {
    await apiClient.delete(`/api/v1/ai/conversations/${id}`);
  },
};
