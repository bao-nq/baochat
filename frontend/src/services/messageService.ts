import { api } from './api';
import type { ApiResponse, Message, PageResponse, ReadReceiptEvent } from '../types';

export const messageService = {
  async getMessages(conversationId: number, page = 0, size = 30): Promise<PageResponse<Message>> {
    const response = await api.get<ApiResponse<PageResponse<Message>>>(
      `/conversations/${conversationId}/messages`,
      { params: { page, size } }
    );
    return response.data.data;
  },

  async markAsRead(conversationId: number): Promise<ReadReceiptEvent> {
    const response = await api.post<ApiResponse<ReadReceiptEvent>>(
      `/conversations/${conversationId}/read`
    );
    return response.data.data;
  },
};
