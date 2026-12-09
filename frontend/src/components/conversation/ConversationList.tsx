import { useState } from 'react';
import { MessageSquare, Plus, Search, RefreshCw } from 'lucide-react';
import type { Conversation } from '../../types';
import { formatConversationTime } from '../../utils/date';
import { Avatar } from '../common/Avatar';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface ConversationListProps {
  conversations: Conversation[];
  activeConversationId: number | null;
  currentUserId: number;
  isLoading: boolean;
  error: string | null;
  onSelect: (conversationId: number) => void;
  onNewChat: () => void;
  onRetry: () => void;
}

export function ConversationList({
  conversations,
  activeConversationId,
  currentUserId,
  isLoading,
  error,
  onSelect,
  onNewChat,
  onRetry,
}: ConversationListProps) {
  const [filter, setFilter] = useState('');

  const filtered = conversations.filter((c) => {
    const keyword = filter.trim().toLowerCase();
    if (!keyword) return true;
    const name = (c.otherUser?.displayName || c.name || '').toLowerCase();
    const username = (c.otherUser?.username || '').toLowerCase();
    return name.includes(keyword) || username.includes(keyword);
  });

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Cuộc trò chuyện
        </h2>
        <button
          type="button"
          onClick={onNewChat}
          className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-blue-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Tin nhắn mới
        </button>
      </div>

      <div className="px-4 pb-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Lọc cuộc hội thoại..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-3">
        {isLoading ? (
          <LoadingSpinner label="Đang tải hội thoại..." />
        ) : error ? (
          <div className="m-2 rounded-xl bg-rose-50 p-4 text-center dark:bg-rose-950/60">
            <p className="text-sm text-rose-700 dark:text-rose-300">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Thử lại
            </button>
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <div className="mb-3 rounded-full bg-slate-100 p-3 text-slate-400 dark:bg-slate-800">
              <MessageSquare className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Chưa có cuộc trò chuyện nào
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Nhấn &ldquo;Tin nhắn mới&rdquo; để tìm bạn bè và bắt đầu trò chuyện.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Không có cuộc hội thoại khớp với &ldquo;{filter}&rdquo;.
          </div>
        ) : (
          <ul className="space-y-1">
            {filtered.map((convo) => {
              const isActive = convo.id === activeConversationId;
              const title = convo.otherUser?.displayName || convo.name || 'Cuộc hội thoại';
              const lastMsg = convo.lastMessage;
              const lastPreview = lastMsg
                ? `${lastMsg.senderId === currentUserId ? 'Bạn: ' : ''}${lastMsg.content}`
                : 'Chưa có tin nhắn nào';
              const displayTime = formatConversationTime(lastMsg?.createdAt ?? convo.updatedAt);

              return (
                <li key={convo.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(convo.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                      isActive
                        ? 'bg-blue-50 text-blue-950 dark:bg-blue-950/60 dark:text-blue-100'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <Avatar
                      name={title}
                      avatarUrl={convo.otherUser?.avatarUrl}
                      status={convo.otherUser?.status ?? 'OFFLINE'}
                      showStatus
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {title}
                        </span>
                        <span className="shrink-0 text-[11px] text-slate-400">{displayTime}</span>
                      </div>

                      <div className="mt-0.5 flex items-center justify-between gap-2">
                        <p
                          className={`truncate text-xs ${
                            convo.unreadCount > 0
                              ? 'font-semibold text-slate-900 dark:text-slate-100'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {lastPreview}
                        </p>

                        {convo.unreadCount > 0 && (
                          <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[11px] font-bold text-white">
                            {convo.unreadCount > 99 ? '99+' : convo.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
