import { useEffect, useRef } from 'react';
import { AlertCircle, ArrowUpCircle, MessageCircle, RefreshCw, X } from 'lucide-react';
import type { Conversation, Message, WsConnectionStatus } from '../../types';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ChatHeader } from './ChatHeader';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';

interface ChatWindowProps {
  conversation: Conversation;
  messages: Message[];
  currentUserId: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  wsError: string | null;
  wsStatus: WsConnectionStatus;
  enterToSend: boolean;
  compactMode: boolean;
  onSend: (content: string) => boolean;
  onLoadMore: () => void;
  onRetry: () => void;
  onClearWsError: () => void;
  onBackMobile: () => void;
}

export function ChatWindow({
  conversation,
  messages,
  currentUserId,
  isLoading,
  isLoadingMore,
  hasMore,
  error,
  wsError,
  wsStatus,
  enterToSend,
  compactMode,
  onSend,
  onLoadMore,
  onRetry,
  onClearWsError,
  onBackMobile,
}: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const lastMessageId = messages[messages.length - 1]?.id;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation.id, lastMessageId]);

  const otherMember = conversation.members.find((m) => m.user.id !== currentUserId);
  const otherLastReadAt = otherMember?.lastReadAt ? new Date(otherMember.lastReadAt).getTime() : 0;

  let latestOwnMsgId: number | null = null;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].senderId === currentUserId) {
      latestOwnMsgId = messages[i].id;
      break;
    }
  }

  return (
    <div className="flex h-full flex-col bg-slate-50 dark:bg-slate-950">
      <ChatHeader
        conversation={conversation}
        wsStatus={wsStatus}
        onBackMobile={onBackMobile}
      />

      {wsError && (
        <div className="flex items-center justify-between gap-2 bg-rose-50 px-4 py-2 text-xs text-rose-700 dark:bg-rose-950/70 dark:text-rose-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{wsError}</span>
          </div>
          <button type="button" onClick={onClearWsError} aria-label="Đóng thông báo lỗi">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-4">
        {isLoading ? (
          <LoadingSpinner label="Đang tải lịch sử tin nhắn..." />
        ) : error ? (
          <div className="mx-auto mt-10 max-w-sm rounded-2xl bg-white p-6 text-center shadow-sm dark:bg-slate-900">
            <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Tải lại
            </button>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-3 rounded-full bg-blue-50 p-4 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <MessageCircle className="h-7 w-7" />
            </div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Hãy gửi lời chào đầu tiên!
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Tin nhắn sẽ được đồng bộ tức thời và lưu trữ an toàn.
            </p>
          </div>
        ) : (
          <div>
            {hasMore && (
              <div className="mb-4 flex justify-center">
                <button
                  type="button"
                  disabled={isLoadingMore}
                  onClick={onLoadMore}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  <ArrowUpCircle className="h-3.5 w-3.5" />
                  {isLoadingMore ? 'Đang tải...' : 'Tải tin nhắn cũ hơn'}
                </button>
              </div>
            )}

            {messages.map((msg) => {
              const isOwn = msg.senderId === currentUserId;
              const isReadByOther =
                isOwn &&
                msg.id === latestOwnMsgId &&
                otherLastReadAt >= new Date(msg.createdAt).getTime();

              return (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  isOwn={isOwn}
                  isReadByOther={isReadByOther}
                  compact={compactMode}
                />
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <MessageInput
        disabled={wsStatus !== 'CONNECTED'}
        enterToSend={enterToSend}
        onSend={onSend}
      />
    </div>
  );
}
