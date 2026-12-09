import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, MessageSquarePlus, MessagesSquare, Settings, User as UserIcon } from 'lucide-react';
import { ChatWindow } from '../components/chat/ChatWindow';
import { Avatar } from '../components/common/Avatar';
import { ConnectionBadge } from '../components/common/ConnectionBadge';
import { ConversationList } from '../components/conversation/ConversationList';
import { UserSearchModal } from '../components/conversation/UserSearchModal';
import { useAuthStore } from '../stores/authStore';
import { useChatStore } from '../stores/chatStore';
import type { User } from '../types';

export function ChatPage() {
  const { user, token, settings, logout } = useAuthStore();
  const {
    conversations,
    activeConversationId,
    messagesByConversation,
    paginationByConversation,
    isLoadingConversations,
    isLoadingMessages,
    conversationsError,
    messagesError,
    wsError,
    wsStatus,
    connectRealtime,
    disconnectRealtime,
    loadConversations,
    selectConversation,
    startDirectConversation,
    loadOlderMessages,
    sendMessage,
    clearWsError,
    reset,
  } = useChatStore();

  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    if (!user || !token) return;
    connectRealtime(token, user.id);
    void loadConversations();

    return () => {
      disconnectRealtime();
    };
  }, [user?.id, token, connectRealtime, disconnectRealtime, loadConversations]);

  if (!user) return null;

  const activeConversation = conversations.find((c) => c.id === activeConversationId) || null;
  const activeMessages = activeConversationId
    ? messagesByConversation[activeConversationId] || []
    : [];
  const activePagination = activeConversationId
    ? paginationByConversation[activeConversationId]
    : undefined;

  const handleSelectUser = async (targetUser: User) => {
    await startDirectConversation(targetUser.id, user.id);
  };

  const handleLogout = () => {
    reset();
    logout();
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
      {/* Sidebar danh sách cuộc hội thoại */}
      <aside
        className={`flex h-full w-full flex-col border-r border-slate-200 bg-white md:w-80 lg:w-96 dark:border-slate-800 dark:bg-slate-900 ${
          activeConversation ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar
              name={user.displayName}
              avatarUrl={user.avatarUrl}
              status={wsStatus === 'CONNECTED' ? 'ONLINE' : 'OFFLINE'}
              showStatus
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {user.displayName}
              </p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                @{user.username}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Link
              to="/profile"
              title="Hồ sơ cá nhân"
              aria-label="Hồ sơ cá nhân"
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <UserIcon className="h-4 w-4" />
            </Link>
            <Link
              to="/settings"
              title="Cài đặt"
              aria-label="Cài đặt"
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <Settings className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Đăng xuất"
              aria-label="Đăng xuất"
              className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="border-b border-slate-100 px-4 py-2 sm:hidden dark:border-slate-800">
          <ConnectionBadge status={wsStatus} />
        </div>

        <div className="min-h-0 flex-1">
          <ConversationList
            conversations={conversations}
            activeConversationId={activeConversationId}
            currentUserId={user.id}
            isLoading={isLoadingConversations}
            error={conversationsError}
            onSelect={(id) => void selectConversation(id, user.id)}
            onNewChat={() => setIsSearchOpen(true)}
            onRetry={() => void loadConversations()}
          />
        </div>
      </aside>

      {/* Khu vực khung chat chính */}
      <main className={`h-full min-w-0 flex-1 ${activeConversation ? 'flex flex-col' : 'hidden md:flex md:flex-col'}`}>
        {activeConversation ? (
          <ChatWindow
            conversation={activeConversation}
            messages={activeMessages}
            currentUserId={user.id}
            isLoading={isLoadingMessages}
            isLoadingMore={activePagination?.isLoadingMore ?? false}
            hasMore={activePagination?.hasMore ?? false}
            error={messagesError}
            wsError={wsError}
            wsStatus={wsStatus}
            enterToSend={settings.enterToSend}
            compactMode={settings.compactMode}
            onSend={(content) => sendMessage(activeConversation.id, content)}
            onLoadMore={() => void loadOlderMessages(activeConversation.id)}
            onRetry={() => void selectConversation(activeConversation.id, user.id)}
            onClearWsError={clearWsError}
            onBackMobile={() => void selectConversation(null)}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center bg-slate-50 px-6 text-center dark:bg-slate-950">
            <div className="mb-4 rounded-2xl bg-blue-50 p-4 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <MessagesSquare className="h-10 w-10" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              Chào mừng đến với Web Chat Realtime
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Chọn một cuộc trò chuyện ở danh sách bên trái hoặc tìm kiếm người dùng để bắt đầu nhắn tin tức thời.
            </p>
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
            >
              <MessageSquarePlus className="h-4 w-4" />
              Bắt đầu cuộc trò chuyện mới
            </button>
          </div>
        )}
      </main>

      <UserSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectUser={handleSelectUser}
      />
    </div>
  );
}
