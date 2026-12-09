package com.realtimechat.message.service;

import com.realtimechat.common.PageResponse;
import com.realtimechat.conversation.entity.Conversation;
import com.realtimechat.conversation.entity.ConversationMember;
import com.realtimechat.conversation.repository.ConversationMemberRepository;
import com.realtimechat.conversation.repository.ConversationRepository;
import com.realtimechat.exception.AppException;
import com.realtimechat.exception.ErrorCode;
import com.realtimechat.message.dto.MessageResponse;
import com.realtimechat.message.dto.ReadReceiptResponse;
import com.realtimechat.message.entity.Message;
import com.realtimechat.message.entity.MessageType;
import com.realtimechat.message.mapper.MessageMapper;
import com.realtimechat.message.repository.MessageRepository;
import com.realtimechat.user.entity.User;
import com.realtimechat.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class MessageService {

    private static final int MAX_MESSAGE_LENGTH = 4000;

    private final MessageRepository messageRepository;
    private final ConversationRepository conversationRepository;
    private final ConversationMemberRepository memberRepository;
    private final UserService userService;
    private final MessageMapper messageMapper;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional(readOnly = true)
    public PageResponse<MessageResponse> getMessages(Long conversationId, Long currentUserId, int page, int size) {
        verifyMembership(conversationId, currentUserId);

        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 100);
        Pageable pageable = PageRequest.of(
                safePage,
                safeSize,
                Sort.by(Sort.Order.desc("createdAt"), Sort.Order.desc("id"))
        );

        Page<Message> messagePage = messageRepository.findByConversationIdAndDeletedAtIsNull(conversationId, pageable);
        return PageResponse.from(messagePage.map(messageMapper::toResponse));
    }

    @Transactional
    public MessageResponse sendMessage(Long conversationId, Long senderId, String rawContent) {
        if (rawContent == null || rawContent.trim().isEmpty()) {
            throw new AppException(ErrorCode.VALIDATION_ERROR, "Nội dung tin nhắn không được để trống.");
        }
        String trimmedContent = rawContent.trim();
        if (trimmedContent.length() > MAX_MESSAGE_LENGTH) {
            throw new AppException(ErrorCode.VALIDATION_ERROR, "Tin nhắn không được vượt quá 4000 ký tự.");
        }

        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new AppException(ErrorCode.CONVERSATION_NOT_FOUND));

        ConversationMember senderMember = memberRepository.findByConversationIdAndUserId(conversationId, senderId)
                .orElseThrow(() -> new AppException(ErrorCode.NOT_CONVERSATION_MEMBER));

        User sender = userService.getEntityById(senderId);
        LocalDateTime now = LocalDateTime.now();

        Message message = Message.builder()
                .conversation(conversation)
                .sender(sender)
                .content(trimmedContent)
                .messageType(MessageType.TEXT)
                .createdAt(now)
                .updatedAt(now)
                .build();

        Message saved = messageRepository.save(message);

        conversation.setUpdatedAt(now);
        conversationRepository.save(conversation);

        senderMember.setLastReadAt(now);
        memberRepository.save(senderMember);

        return messageMapper.toResponse(saved);
    }

    @Transactional
    public ReadReceiptResponse markAsRead(Long conversationId, Long currentUserId) {
        ConversationMember member = verifyMembership(conversationId, currentUserId);
        LocalDateTime now = LocalDateTime.now();
        member.setLastReadAt(now);
        memberRepository.save(member);

        ReadReceiptResponse receipt = ReadReceiptResponse.builder()
                .conversationId(conversationId)
                .userId(currentUserId)
                .lastReadAt(now)
                .build();

        messagingTemplate.convertAndSend("/topic/conversations/" + conversationId + "/read", receipt);
        return receipt;
    }

    private ConversationMember verifyMembership(Long conversationId, Long userId) {
        if (!conversationRepository.existsById(conversationId)) {
            throw new AppException(ErrorCode.CONVERSATION_NOT_FOUND);
        }
        return memberRepository.findByConversationIdAndUserId(conversationId, userId)
                .orElseThrow(() -> new AppException(ErrorCode.NOT_CONVERSATION_MEMBER));
    }
}
