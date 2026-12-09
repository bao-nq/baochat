import { api } from './api';
import type { ApiResponse, AuthPayload, LoginRequest, RegisterRequest, User } from '../types';

export const authService = {
  async register(payload: RegisterRequest): Promise<AuthPayload> {
    const response = await api.post<ApiResponse<AuthPayload>>('/auth/register', payload);
    return response.data.data;
  },

  async login(payload: LoginRequest): Promise<AuthPayload> {
    const response = await api.post<ApiResponse<AuthPayload>>('/auth/login', payload);
    return response.data.data;
  },

  async getCurrentUser(): Promise<User> {
    const response = await api.get<ApiResponse<User>>('/auth/me');
    return response.data.data;
  },
};
