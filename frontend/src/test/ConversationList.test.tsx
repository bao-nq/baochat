import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConversationList } from '../components/conversation/ConversationList';
import type { Conversation } from '../types';

const sampleConversations: Conversation[] = [
  {
    id: 1,
    type: 'DIRECT',
    name: 'Minh Trần',
    otherUser: {
      id: 2,
      username: 'minh',
      email: 'minh@example.com',
      displayName: 'Minh Trần',
      avatarUrl: null,
      status: 'ONLINE',
    },
    members: [],
    lastMessage: {
      id: 11,
      conversationId: 1,
      senderId: 2,
      senderUsername: 'minh',
      senderName: 'Minh Trần',
      senderAvatarUrl: null,
      content: 'Hôm nay họp lúc mấy giờ?',
      messageType: 'TEXT',
      createdAt: '2026-12-08T10:30:00',
    },
    unreadCount: 2,
    createdAt: '2026-12-08T10:00:00',
    updatedAt: '2026-12-08T10:30:00',
  },
];

describe('ConversationList', () => {
  it('hiển thị trạng thái loading', () => {
    render(
      <ConversationList
        conversations={[]}
        activeConversationId={null}
        currentUserId={1}
        isLoading={true}
        error={null}
        onSelect={vi.fn()}
        onNewChat={vi.fn()}
        onRetry={vi.fn()}
      />
    );
    expect(screen.getByText('Đang tải hội thoại...')).toBeInTheDocument();
  });

  it('hiển thị trạng thái lỗi và nút thử lại', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <ConversationList
        conversations={[]}
        activeConversationId={null}
        currentUserId={1}
        isLoading={false}
        error="Không thể tải danh sách cuộc hội thoại."
        onSelect={vi.fn()}
        onNewChat={vi.fn()}
        onRetry={onRetry}
      />
    );
    expect(screen.getByText('Không thể tải danh sách cuộc hội thoại.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /thử lại/i }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('hiển thị trạng thái empty khi chưa có cuộc trò chuyện', () => {
    render(
      <ConversationList
        conversations={[]}
        activeConversationId={null}
        currentUserId={1}
        isLoading={false}
        error={null}
        onSelect={vi.fn()}
        onNewChat={vi.fn()}
        onRetry={vi.fn()}
      />
    );
    expect(screen.getByText('Chưa có cuộc trò chuyện nào')).toBeInTheDocument();
  });

  it('hiển thị danh sách hội thoại và cho phép chọn', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <ConversationList
        conversations={sampleConversations}
        activeConversationId={null}
        currentUserId={1}
        isLoading={false}
        error={null}
        onSelect={onSelect}
        onNewChat={vi.fn()}
        onRetry={vi.fn()}
      />
    );

    expect(screen.getByText('Minh Trần')).toBeInTheDocument();
    expect(screen.getByText('Hôm nay họp lúc mấy giờ?')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();

    await user.click(screen.getByText('Minh Trần'));
    expect(onSelect).toHaveBeenCalledWith(1);
  });
});
