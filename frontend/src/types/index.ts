export type UserStatus = 'ONLINE' | 'OFFLINE';

export interface User {
  id: number;
  username: string;
  email: string;
  displayName: string;
  avatarUrl: string | null;
  status: UserStatus;
  createdAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  code: string;
  message: string;
  errors?: Record<string, string> | null;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface AuthPayload {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  displayName: string;
}

export interface UpdateProfileRequest {
  displayName: string;
  avatarUrl: string;
}

export type ConversationType = 'DIRECT' | 'GROUP';

export interface ConversationMember {
  user: User;
  joinedAt: string;
  lastReadAt: string | null;
}

export type MessageType = 'TEXT' | 'IMAGE';

export interface Message {
  id: number;
  conversationId: number;
  senderId: number;
  senderUsername: string;
  senderName: string;
  senderAvatarUrl: string | null;
  content: string;
  messageType: MessageType;
  createdAt: string;
  updatedAt?: string;
}

export interface Conversation {
  id: number;
  type: ConversationType;
  name: string;
  otherUser: User | null;
  members: ConversationMember[];
  lastMessage: Message | null;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReadReceiptEvent {
  conversationId: number;
  userId: number;
  lastReadAt: string;
}

export interface PresenceEvent {
  userId: number;
  status: UserStatus;
  timestamp: string;
}

export type WsConnectionStatus = 'DISCONNECTED' | 'CONNECTING' | 'CONNECTED' | 'ERROR';

export interface AppSettings {
  darkMode: boolean;
  enterToSend: boolean;
  compactMode: boolean;
  soundEnabled: boolean;
}
