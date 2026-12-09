import { create } from 'zustand';
import { conversationService } from '../services/conversationService';
import { messageService } from '../services/messageService';
import { websocketService } from '../services/websocketService';
import type { Conversation, Message, PresenceEvent, ReadReceiptEvent, WsConnectionStatus } from '../types';
import { parseApiError } from '../utils/error';

const MESSAGE_PAGE_SIZE = 30;

interface ConversationPagination {
  page: number;
  hasMore: boolean;
  isLoadingMore: boolean;
}

interface ChatState {
  conversations: Conversation[];
  activeConversationId: number | null;
  messagesByConversation: Record<number, Message[]>;
  paginationByConversation: Record<number, ConversationPagination>;
  isLoadingConversations: boolean;
  isLoadingMessages: boolean;
  conversationsError: string | null;
  messagesError: string | null;
  wsError: string | null;
  wsStatus: WsConnectionStatus;

  connectRealtime: (token: string, userId: number) => void;
  disconnectRealtime: () => void;
  loadConversations: () => Promise<void>;
  selectConversation: (conversationId: number | null, currentUserId?: number) => Promise<void>;
  startDirectConversation: (targetUserId: number, currentUserId: number) => Promise<Conversation>;
  loadOlderMessages: (conversationId: number) => Promise<void>;
  sendMessage: (conversationId: number, content: string) => boolean;
  clearWsError: () => void;
  reset: () => void;
}

function sortConversationsByRecent(list: Conversation[]): Conversation[] {
  return [...list].sort((a, b) => {
    const timeA = new Date(a.lastMessage?.createdAt ?? a.updatedAt).getTime();
    const timeB = new Date(b.lastMessage?.createdAt ?? b.updatedAt).getTime();
    return timeB - timeA || b.id - a.id;
  });
}

export const useChatStore = create<ChatState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messagesByConversation: {},
  paginationByConversation: {},
  isLoadingConversations: false,
  isLoadingMessages: false,
  conversationsError: null,
  messagesError: null,
  wsError: null,
  wsStatus: 'DISCONNECTED',

  connectRealtime: (token, userId) => {
    websocketService.setHandlers({
      onStatus: (wsStatus) => set({ wsStatus }),
      onError: (err) => set({ wsError: err.message || 'Lỗi gửi tin nhắn.' }),
      onMessage: (incoming) => {
        const state = get();
        const convoId = incoming.conversationId;
        const existingMsgs = state.messagesByConversation[convoId] || [];

        if (!existingMsgs.some((m) => m.id === incoming.id)) {
          set((prev) => ({
            messagesByConversation: {
              ...prev.messagesByConversation,
              [convoId]: [...(prev.messagesByConversation[convoId] || []), incoming],
            },
          }));
        }

        const existsInList = state.conversations.some((c) => c.id === convoId);
        if (!existsInList) {
          void get().loadConversations();
          return;
        }

        const isActive = state.activeConversationId === convoId;
        const isFromOther = incoming.senderId !== userId;

        set((prev) => ({
          conversations: sortConversationsByRecent(
            prev.conversations.map((c) => {
              if (c.id !== convoId) return c;
              return {
                ...c,
                lastMessage: incoming,
                updatedAt: incoming.createdAt,
                unreadCount: isActive ? 0 : isFromOther ? c.unreadCount + 1 : c.unreadCount,
              };
            })
          ),
        }));

        if (isActive && isFromOther) {
          void messageService.markAsRead(convoId).catch(() => undefined);
        }
      },
      onRead: (receipt: ReadReceiptEvent) => {
        set((prev) => ({
          conversations: prev.conversations.map((c) => {
            if (c.id !== receipt.conversationId) return c;
            return {
              ...c,
              unreadCount: receipt.userId === userId ? 0 : c.unreadCount,
              members: c.members.map((m) =>
                m.user.id === receipt.userId ? { ...m, lastReadAt: receipt.lastReadAt } : m
              ),
            };
          }),
        }));
      },
      onPresence: (event: PresenceEvent) => {
        set((prev) => ({
          conversations: prev.conversations.map((c) => {
            const updatedOther =
              c.otherUser && c.otherUser.id === event.userId
                ? { ...c.otherUser, status: event.status }
                : c.otherUser;
            const updatedMembers = c.members.map((m) =>
              m.user.id === event.userId
                ? { ...m, user: { ...m.user, status: event.status } }
                : m
            );
            return {
              ...c,
              otherUser: updatedOther,
              members: updatedMembers,
            };
          }),
        }));
      },
    });

    websocketService.connect(token, userId);
  },

  disconnectRealtime: () => {
    websocketService.disconnect();
    set({ wsStatus: 'DISCONNECTED' });
  },

  loadConversations: async () => {
    set({ isLoadingConversations: true, conversationsError: null });
    try {
      const conversations = await conversationService.getConversations();
      const sorted = sortConversationsByRecent(conversations);
      sorted.forEach((c) => websocketService.subscribeConversation(c.id));
      set({ conversations: sorted, isLoadingConversations: false });
    } catch (err) {
      const parsed = parseApiError(err, 'Không thể tải danh sách cuộc hội thoại.');
      set({ conversationsError: parsed.message, isLoadingConversations: false });
    }
  },

  selectConversation: async (conversationId, currentUserId) => {
    if (conversationId === null) {
      set({ activeConversationId: null });
      return;
    }

    set({ activeConversationId: conversationId, isLoadingMessages: true, messagesError: null });
    websocketService.subscribeConversation(conversationId);

    try {
      const pageData = await messageService.getMessages(conversationId, 0, MESSAGE_PAGE_SIZE);
      const ordered = [...pageData.content].reverse();

      set((prev) => ({
        messagesByConversation: {
          ...prev.messagesByConversation,
          [conversationId]: ordered,
        },
        paginationByConversation: {
          ...prev.paginationByConversation,
          [conversationId]: {
            page: 0,
            hasMore: !pageData.last,
            isLoadingMore: false,
          },
        },
        isLoadingMessages: false,
      }));

      const targetConvo = get().conversations.find((c) => c.id === conversationId);
      if (targetConvo && targetConvo.unreadCount > 0 && currentUserId) {
        await messageService.markAsRead(conversationId);
        set((prev) => ({
          conversations: prev.conversations.map((c) =>
            c.id === conversationId ? { ...c, unreadCount: 0 } : c
          ),
        }));
      }
    } catch (err) {
      const parsed = parseApiError(err, 'Không thể tải lịch sử tin nhắn.');
      set({ messagesError: parsed.message, isLoadingMessages: false });
    }
  },

  startDirectConversation: async (targetUserId, currentUserId) => {
    const convo = await conversationService.createOrGetDirect(targetUserId);
    websocketService.subscribeConversation(convo.id);

    set((prev) => {
      const exists = prev.conversations.some((c) => c.id === convo.id);
      const updated = exists
        ? prev.conversations.map((c) => (c.id === convo.id ? convo : c))
        : [convo, ...prev.conversations];
      return { conversations: sortConversationsByRecent(updated) };
    });

    await get().selectConversation(convo.id, currentUserId);
    return convo;
  },

  loadOlderMessages: async (conversationId) => {
    const meta = get().paginationByConversation[conversationId];
    if (!meta || !meta.hasMore || meta.isLoadingMore) {
      return;
    }

    set((prev) => ({
      paginationByConversation: {
        ...prev.paginationByConversation,
        [conversationId]: { ...meta, isLoadingMore: true },
      },
    }));

    try {
      const nextPage = meta.page + 1;
      const pageData = await messageService.getMessages(conversationId, nextPage, MESSAGE_PAGE_SIZE);
      const olderOrdered = [...pageData.content].reverse();

      set((prev) => {
        const current = prev.messagesByConversation[conversationId] || [];
        const existingIds = new Set(current.map((m) => m.id));
        const uniqueOlder = olderOrdered.filter((m) => !existingIds.has(m.id));
        return {
          messagesByConversation: {
            ...prev.messagesByConversation,
            [conversationId]: [...uniqueOlder, ...current],
          },
          paginationByConversation: {
            ...prev.paginationByConversation,
            [conversationId]: {
              page: nextPage,
              hasMore: !pageData.last,
              isLoadingMore: false,
            },
          },
        };
      });
    } catch {
      set((prev) => ({
        paginationByConversation: {
          ...prev.paginationByConversation,
          [conversationId]: { ...meta, isLoadingMore: false },
        },
      }));
    }
  },

  sendMessage: (conversationId, content) => {
    const trimmed = content.trim();
    if (!trimmed) return false;
    return websocketService.sendMessage(conversationId, trimmed);
  },

  clearWsError: () => set({ wsError: null }),

  reset: () => {
    websocketService.disconnect();
    set({
      conversations: [],
      activeConversationId: null,
      messagesByConversation: {},
      paginationByConversation: {},
      isLoadingConversations: false,
      isLoadingMessages: false,
      conversationsError: null,
      messagesError: null,
      wsError: null,
      wsStatus: 'DISCONNECTED',
    });
  },
}));
