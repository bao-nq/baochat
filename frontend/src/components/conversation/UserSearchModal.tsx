import { useEffect, useState } from 'react';
import { MessageSquarePlus, Search, X } from 'lucide-react';
import { userService } from '../../services/userService';
import type { User } from '../../types';
import { parseApiError } from '../../utils/error';
import { Avatar } from '../common/Avatar';
import { LoadingSpinner } from '../common/LoadingSpinner';

interface UserSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectUser: (user: User) => Promise<void>;
}

export function UserSearchModal({ isOpen, onClose, onSelectUser }: UserSearchModalProps) {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [creatingId, setCreatingId] = useState<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await userService.searchUsers(query, 0, 20);
        setUsers(res.content);
      } catch (err) {
        setError(parseApiError(err, 'Không thể tìm kiếm người dùng.').message);
      } finally {
        setIsLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [isOpen, query]);

  if (!isOpen) return null;

  const handleSelect = async (user: User) => {
    setCreatingId(user.id);
    setError(null);
    try {
      await onSelectUser(user);
      setQuery('');
      onClose();
    } catch (err) {
      setError(parseApiError(err, 'Không thể bắt đầu cuộc trò chuyện.').message);
    } finally {
      setCreatingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Cuộc trò chuyện mới
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-100 p-4 dark:border-slate-800">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm theo tên hoặc username..."
              autoFocus
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {error && (
            <div className="mb-3 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
              {error}
            </div>
          )}

          {isLoading ? (
            <LoadingSpinner label="Đang tìm người dùng..." />
          ) : users.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Không tìm thấy người dùng phù hợp.
            </div>
          ) : (
            <ul className="space-y-1">
              {users.map((user) => (
                <li key={user.id}>
                  <button
                    type="button"
                    disabled={creatingId === user.id}
                    onClick={() => void handleSelect(user)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition hover:bg-slate-100 disabled:opacity-60 dark:hover:bg-slate-800"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar
                        name={user.displayName}
                        avatarUrl={user.avatarUrl}
                        status={user.status}
                        showStatus
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {user.displayName}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          @{user.username}
                        </p>
                      </div>
                    </div>
                    <span className="ml-2 inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600 dark:bg-blue-950/60 dark:text-blue-300">
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      {creatingId === user.id ? 'Đang mở...' : 'Nhắn tin'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
