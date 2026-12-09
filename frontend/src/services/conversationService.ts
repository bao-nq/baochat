import { api } from './api';
import type { ApiResponse, Conversation } from '../types';

export const conversationService = {
  async getConversations(): Promise<Conversation[]> {
    const response = await api.get<ApiResponse<Conversation[]>>('/conversations');
    return response.data.data;
  },

  async getConversationById(id: number): Promise<Conversation> {
    const response = await api.get<ApiResponse<Conversation>>(`/conversations/${id}`);
    return response.data.data;
  },

  async createOrGetDirect(targetUserId: number): Promise<Conversation> {
    const response = await api.post<ApiResponse<Conversation>>('/conversations', { targetUserId });
    return response.data.data;
  },
};
