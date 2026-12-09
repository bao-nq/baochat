import { CheckCheck } from 'lucide-react';
import type { Message } from '../../types';
import { formatMessageTime } from '../../utils/date';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  isReadByOther?: boolean;
  compact?: boolean;
}

export function MessageBubble({
  message,
  isOwn,
  isReadByOther = false,
  compact = false,
}: MessageBubbleProps) {
  return (
    <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} ${compact ? 'mb-1.5' : 'mb-3'}`}>
      {!isOwn && (
        <span className="mb-1 px-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {message.senderName}
        </span>
      )}

      <div
        className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm shadow-sm sm:max-w-[70%] ${
          isOwn
            ? 'rounded-br-sm bg-blue-600 text-white'
            : 'rounded-bl-sm bg-white text-slate-900 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700'
        }`}
      >
        {message.content}
      </div>

      <div className="mt-1 flex items-center gap-1 px-1 text-[11px] text-slate-400">
        <span>{formatMessageTime(message.createdAt)}</span>
        {isOwn && isReadByOther && (
          <span className="inline-flex items-center gap-0.5 text-blue-600 dark:text-blue-400">
            <CheckCheck className="h-3.5 w-3.5" />
            Đã xem
          </span>
        )}
      </div>
    </div>
  );
}
