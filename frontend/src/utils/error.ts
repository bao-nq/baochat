import axios from 'axios';
import type { ApiErrorResponse } from '../types';

export interface ParsedApiError {
  message: string;
  fieldErrors: Record<string, string>;
  code?: string;
}

export function parseApiError(error: unknown, fallbackMessage = 'Đã xảy ra lỗi. Vui lòng thử lại.'): ParsedApiError {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const data = error.response?.data;
    if (data) {
      return {
        message: data.message || fallbackMessage,
        fieldErrors: data.errors ?? {},
        code: data.code,
      };
    }
    if (error.code === 'ERR_NETWORK') {
      return {
        message: 'Không thể kết nối tới máy chủ. Vui lòng kiểm tra lại kết nối mạng.',
        fieldErrors: {},
      };
    }
  }
  if (error instanceof Error && error.message) {
    return {
      message: error.message,
      fieldErrors: {},
    };
  }
  return {
    message: fallbackMessage,
    fieldErrors: {},
  };
}
