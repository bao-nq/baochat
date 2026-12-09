package com.realtimechat.message;

import com.realtimechat.conversation.entity.Conversation;
import com.realtimechat.conversation.entity.ConversationMember;
import com.realtimechat.conversation.entity.ConversationType;
import com.realtimechat.conversation.repository.ConversationMemberRepository;
import com.realtimechat.conversation.repository.ConversationRepository;
import com.realtimechat.exception.AppException;
import com.realtimechat.exception.ErrorCode;
import com.realtimechat.message.dto.MessageResponse;
import com.realtimechat.message.entity.Message;
import com.realtimechat.message.entity.MessageType;
import com.realtimechat.message.mapper.MessageMapper;
import com.realtimechat.message.repository.MessageRepository;
import com.realtimechat.message.service.MessageService;
import com.realtimechat.user.entity.User;
import com.realtimechat.user.entity.UserStatus;
import com.realtimechat.user.service.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MessageServiceTest {

    @Mock
    private MessageRepository messageRepository;
    @Mock
    private ConversationRepository conversationRepository;
    @Mock
    private ConversationMemberRepository memberRepository;
    @Mock
    private UserService userService;
    @Mock
    private SimpMessagingTemplate messagingTemplate;

    private MessageService messageService;

    @BeforeEach
    void setUp() {
        messageService = new MessageService(
                messageRepository,
                conversationRepository,
                memberRepository,
                userService,
                new MessageMapper(),
                messagingTemplate
        );
    }

    @Test
    void sendMessage_validMember_savesAndReturnsResponse() {
        User sender = User.builder()
                .id(1L)
                .username("bao")
                .email("bao@example.com")
                .displayName("Bảo")
                .status(UserStatus.ONLINE)
                .build();
        Conversation conversation = Conversation.builder()
                .id(10L)
                .type(ConversationType.DIRECT)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
        ConversationMember member = ConversationMember.builder()
                .id(100L)
                .conversation(conversation)
                .user(sender)
                .joinedAt(LocalDateTime.now())
                .build();

        when(conversationRepository.findById(10L)).thenReturn(Optional.of(conversation));
        when(memberRepository.findByConversationIdAndUserId(10L, 1L)).thenReturn(Optional.of(member));
        when(userService.getEntityById(1L)).thenReturn(sender);
        when(messageRepository.save(any(Message.class))).thenAnswer(inv -> {
            Message msg = inv.getArgument(0);
            msg.setId(99L);
            return msg;
        });

        MessageResponse response = messageService.sendMessage(10L, 1L, "  Xin chào!  ");

        assertThat(response.getId()).isEqualTo(99L);
        assertThat(response.getConversationId()).isEqualTo(10L);
        assertThat(response.getSenderId()).isEqualTo(1L);
        assertThat(response.getSenderName()).isEqualTo("Bảo");
        assertThat(response.getContent()).isEqualTo("Xin chào!");
        assertThat(response.getMessageType()).isEqualTo(MessageType.TEXT);
        verify(conversationRepository).save(conversation);
        verify(memberRepository).save(member);
    }

    @Test
    void sendMessage_nonExistentConversation_throwsNotFound() {
        when(conversationRepository.findById(999L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> messageService.sendMessage(999L, 1L, "Xin chào"))
                .isInstanceOf(AppException.class)
                .extracting(ex -> ((AppException) ex).getErrorCode())
                .isEqualTo(ErrorCode.CONVERSATION_NOT_FOUND);
    }

    @Test
    void sendMessage_nonMember_throwsForbidden() {
        Conversation conversation = Conversation.builder().id(10L).type(ConversationType.DIRECT).build();
        when(conversationRepository.findById(10L)).thenReturn(Optional.of(conversation));
        when(memberRepository.findByConversationIdAndUserId(10L, 2L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> messageService.sendMessage(10L, 2L, "Xin chào"))
                .isInstanceOf(AppException.class)
                .extracting(ex -> ((AppException) ex).getErrorCode())
                .isEqualTo(ErrorCode.NOT_CONVERSATION_MEMBER);
    }

    @Test
    void sendMessage_blankContent_throwsValidationError() {
        assertThatThrownBy(() -> messageService.sendMessage(10L, 1L, "   "))
                .isInstanceOf(AppException.class)
                .extracting(ex -> ((AppException) ex).getErrorCode())
                .isEqualTo(ErrorCode.VALIDATION_ERROR);
    }
}
