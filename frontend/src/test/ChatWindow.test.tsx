import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ChatWindow } from '../components/chat/ChatWindow';
import type { Conversation, Message } from '../types';

const sampleConvo: Conversation = {
  id: 1,
  type: 'DIRECT',
  name: 'Lan Phạm',
  otherUser: {
    id: 2,
    username: 'lan',
    email: 'lan@example.com',
    displayName: 'Lan Phạm',
    avatarUrl: null,
    status: 'ONLINE',
  },
  members: [
    {
      user: {
        id: 1,
        username: 'bao',
        email: 'bao@example.com',
        displayName: 'Bảo',
        avatarUrl: null,
        status: 'ONLINE',
      },
      joinedAt: '2026-12-08T09:00:00',
      lastReadAt: '2026-12-08T10:05:00',
    },
    {
      user: {
        id: 2,
        username: 'lan',
        email: 'lan@example.com',
        displayName: 'Lan Phạm',
        avatarUrl: null,
        status: 'ONLINE',
      },
      joinedAt: '2026-12-08T09:00:00',
      lastReadAt: '2026-12-08T10:10:00',
    },
  ],
  lastMessage: null,
  unreadCount: 0,
  createdAt: '2026-12-08T09:00:00',
  updatedAt: '2026-12-08T09:00:00',
};

const sampleMessages: Message[] = [
  {
    id: 1,
    conversationId: 1,
    senderId: 2,
    senderUsername: 'lan',
    senderName: 'Lan Phạm',
    senderAvatarUrl: null,
    content: 'Chào Bảo!',
    messageType: 'TEXT',
    createdAt: '2026-12-08T10:00:00',
  },
  {
    id: 2,
    conversationId: 1,
    senderId: 1,
    senderUsername: 'bao',
    senderName: 'Bảo',
    senderAvatarUrl: null,
    content: 'Chào Lan, khỏe không?',
    messageType: 'TEXT',
    createdAt: '2026-12-08T10:05:00',
  },
];

describe('ChatWindow', () => {
  it('hiển thị danh sách tin nhắn, trạng thái đã xem và gửi tin nhắn mới', async () => {
    const user = userEvent.setup();
    const onSend = vi.fn().mockReturnValue(true);

    render(
      <ChatWindow
        conversation={sampleConvo}
        messages={sampleMessages}
        currentUserId={1}
        isLoading={false}
        isLoadingMore={false}
        hasMore={false}
        error={null}
        wsError={null}
        wsStatus="CONNECTED"
        enterToSend={true}
        compactMode={false}
        onSend={onSend}
        onLoadMore={vi.fn()}
        onRetry={vi.fn()}
        onClearWsError={vi.fn()}
        onBackMobile={vi.fn()}
      />
    );

    expect(screen.getByText('Chào Bảo!')).toBeInTheDocument();
    expect(screen.getByText('Chào Lan, khỏe không?')).toBeInTheDocument();
    expect(screen.getByText('Đã xem')).toBeInTheDocument();

    const input = screen.getByPlaceholderText('Nhập tin nhắn...');
    await user.type(input, 'Mọi thứ ổn cả!');
    await user.click(screen.getByRole('button', { name: /gửi tin nhắn/i }));

    expect(onSend).toHaveBeenCalledWith('Mọi thứ ổn cả!');
  });
});
