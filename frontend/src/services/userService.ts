import { api } from './api';
import type { ApiResponse, PageResponse, UpdateProfileRequest, User } from '../types';

export const userService = {
  async searchUsers(query = '', page = 0, size = 15): Promise<PageResponse<User>> {
    const response = await api.get<ApiResponse<PageResponse<User>>>('/users', {
      params: { query, page, size },
    });
    return response.data.data;
  },

  async getUserById(id: number): Promise<User> {
    const response = await api.get<ApiResponse<User>>(`/users/${id}`);
    return response.data.data;
  },

  async updateProfile(payload: UpdateProfileRequest): Promise<User> {
    const response = await api.put<ApiResponse<User>>('/users/me', payload);
    return response.data.data;
  },
};
