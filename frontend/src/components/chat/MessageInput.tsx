import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Send } from 'lucide-react';

interface MessageInputProps {
  disabled?: boolean;
  enterToSend?: boolean;
  onSend: (content: string) => boolean;
}

export function MessageInput({ disabled = false, enterToSend = true, onSend }: MessageInputProps) {
  const [content, setContent] = useState('');

  const submitMessage = () => {
    const trimmed = content.trim();
    if (!trimmed || disabled) return;
    const sent = onSend(trimmed);
    if (sent) {
      setContent('');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitMessage();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (enterToSend && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-end gap-2">
        <textarea
          rows={1}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={disabled ? 'Đang kết nối lại máy chủ...' : 'Nhập tin nhắn...'}
          maxLength={4000}
          className="max-h-32 min-h-[42px] flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:bg-white disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
        <button
          type="submit"
          disabled={disabled || !content.trim()}
          aria-label="Gửi tin nhắn"
          className="inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Gửi</span>
        </button>
      </div>
    </form>
  );
}
