import { ArrowLeft } from 'lucide-react';
import type { Conversation, WsConnectionStatus } from '../../types';
import { Avatar } from '../common/Avatar';
import { ConnectionBadge } from '../common/ConnectionBadge';

interface ChatHeaderProps {
  conversation: Conversation;
  wsStatus: WsConnectionStatus;
  onBackMobile: () => void;
}

export function ChatHeader({ conversation, wsStatus, onBackMobile }: ChatHeaderProps) {
  const other = conversation.otherUser;
  const title = other?.displayName || conversation.name || 'Cuộc hội thoại';
  const isOnline = other?.status === 'ONLINE';

  return (
    <header className="flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onBackMobile}
          aria-label="Quay lại danh sách"
          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 md:hidden dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        <Avatar
          name={title}
          avatarUrl={other?.avatarUrl}
          status={other?.status ?? 'OFFLINE'}
          showStatus
        />

        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {other ? `@${other.username} · ` : ''}
            <span className={isOnline ? 'text-emerald-600 dark:text-emerald-400' : ''}>
              {isOnline ? 'Đang hoạt động' : 'Ngoại tuyến'}
            </span>
          </p>
        </div>
      </div>

      <div className="hidden sm:block">
        <ConnectionBadge status={wsStatus} />
      </div>
    </header>
  );
}
