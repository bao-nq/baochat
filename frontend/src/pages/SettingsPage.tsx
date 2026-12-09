import { Link } from 'react-router-dom';
import { ArrowLeft, LogOut, Moon, Sun } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { useChatStore } from '../stores/chatStore';

export function SettingsPage() {
  const { settings, updateSettings, logout } = useAuthStore();
  const resetChat = useChatStore((s) => s.reset);

  const handleLogout = () => {
    resetChat();
    logout();
  };

  return (
    <div className="min-h-full bg-slate-50 px-4 py-8 dark:bg-slate-950">
      <div className="mx-auto max-w-xl">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại khung chat
        </Link>

        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8 dark:bg-slate-900 dark:ring-slate-800">
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Cài đặt cơ bản
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Tùy chỉnh trải nghiệm giao diện và thao tác nhắn tin của bạn.
          </p>

          <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800">
            <div className="flex items-center justify-between py-4">
              <div className="flex items-center gap-3">
                {settings.darkMode ? (
                  <Moon className="h-5 w-5 text-blue-500" />
                ) : (
                  <Sun className="h-5 w-5 text-amber-500" />
                )}
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    Giao diện tối (Dark Mode)
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Giảm độ chói màn hình khi trò chuyện ban đêm
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                aria-label="Giao diện tối"
                checked={settings.darkMode}
                onChange={(e) => updateSettings({ darkMode: e.target.checked })}
                className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center justify-between py-4">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Nhấn Enter để gửi tin nhắn
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Nhấn Shift + Enter để xuống dòng khi đang bật tùy chọn này
                </p>
              </div>
              <input
                type="checkbox"
                aria-label="Nhấn Enter để gửi"
                checked={settings.enterToSend}
                onChange={(e) => updateSettings({ enterToSend: e.target.checked })}
                className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center justify-between py-4">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Chế độ hiển thị gọn (Compact)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Thu hẹp khoảng cách giữa các tin nhắn trong khung chat
                </p>
              </div>
              <input
                type="checkbox"
                aria-label="Chế độ hiển thị gọn"
                checked={settings.compactMode}
                onChange={(e) => updateSettings({ compactMode: e.target.checked })}
                className="h-5 w-5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mt-6 border-t border-slate-200 pt-6 dark:border-slate-800">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 transition hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-300 dark:hover:bg-rose-900/60"
            >
              <LogOut className="h-4 w-4" />
              Đăng xuất khỏi thiết bị này
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
