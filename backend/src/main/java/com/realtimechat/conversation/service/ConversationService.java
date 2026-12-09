package com.realtimechat.conversation.service;

import com.realtimechat.conversation.dto.ConversationMemberResponse;
import com.realtimechat.conversation.dto.ConversationResponse;
import com.realtimechat.conversation.entity.Conversation;
import com.realtimechat.conversation.entity.ConversationMember;
import com.realtimechat.conversation.entity.ConversationType;
import com.realtimechat.conversation.repository.ConversationMemberRepository;
import com.realtimechat.conversation.repository.ConversationRepository;
import com.realtimechat.exception.AppException;
import com.realtimechat.exception.ErrorCode;
import com.realtimechat.message.dto.MessageResponse;
import com.realtimechat.message.entity.Message;
import com.realtimechat.message.mapper.MessageMapper;
import com.realtimechat.message.repository.MessageRepository;
import com.realtimechat.user.dto.UserResponse;
import com.realtimechat.user.entity.User;
import com.realtimechat.user.mapper.UserMapper;
import com.realtimechat.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ConversationService {

    private final ConversationRepository conversationRepository;
    private final ConversationMemberRepository memberRepository;
    private final MessageRepository messageRepository;
    private final UserService userService;
    private final UserMapper userMapper;
    private final MessageMapper messageMapper;

    @Transactional
    public ConversationResponse createOrGetDirectConversation(Long currentUserId, Long targetUserId) {
        if (currentUserId.equals(targetUserId)) {
            throw new AppException(ErrorCode.CANNOT_CHAT_WITH_SELF);
        }

        User currentUser = userService.getEntityById(currentUserId);
        User targetUser = userService.getEntityById(targetUserId);

        Optional<Conversation> existing = conversationRepository.findDirectConversationBetweenUsers(currentUserId, targetUserId);
        if (existing.isPresent()) {
            return buildConversationDetail(existing.get(), currentUserId);
        }

        LocalDateTime now = LocalDateTime.now();
        Conversation conversation = Conversation.builder()
                .type(ConversationType.DIRECT)
                .createdAt(now)
                .updatedAt(now)
                .build();
        Conversation savedConversation = conversationRepository.save(conversation);

        ConversationMember member1 = ConversationMember.builder()
                .conversation(savedConversation)
                .user(currentUser)
                .joinedAt(now)
                .build();
        ConversationMember member2 = ConversationMember.builder()
                .conversation(savedConversation)
                .user(targetUser)
                .joinedAt(now)
                .build();
        memberRepository.saveAll(List.of(member1, member2));

        return buildConversationDetail(savedConversation, currentUserId);
    }

    @Transactional(readOnly = true)
    public List<ConversationResponse> getUserConversations(Long currentUserId) {
        List<Conversation> conversations = conversationRepository.findAllByMemberUserIdOrderByUpdatedAtDesc(currentUserId);
        if (conversations.isEmpty()) {
            return Collections.emptyList();
        }

        List<Long> conversationIds = conversations.stream().map(Conversation::getId).toList();

        Map<Long, List<ConversationMember>> membersByConvoId = memberRepository
                .findAllByConversationIdsWithUser(conversationIds)
                .stream()
                .collect(Collectors.groupingBy(m -> m.getConversation().getId()));

        Map<Long, MessageResponse> latestMessageByConvoId = new HashMap<>();
        for (Message msg : messageRepository.findLatestMessagesByConversationIds(conversationIds)) {
            latestMessageByConvoId.put(msg.getConversation().getId(), messageMapper.toResponse(msg));
        }

        Map<Long, Long> unreadCountByConvoId = new HashMap<>();
        for (Object[] row : messageRepository.countUnreadByConversationIdsAndUserId(conversationIds, currentUserId)) {
            Long convoId = (Long) row[0];
            Long count = (Long) row[1];
            unreadCountByConvoId.put(convoId, count);
        }

        return conversations.stream()
                .map(convo -> mapToConversationResponse(
                        convo,
                        currentUserId,
                        membersByConvoId.getOrDefault(convo.getId(), Collections.emptyList()),
                        latestMessageByConvoId.get(convo.getId()),
                        unreadCountByConvoId.getOrDefault(convo.getId(), 0L)
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public ConversationResponse getConversationById(Long conversationId, Long currentUserId) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new AppException(ErrorCode.CONVERSATION_NOT_FOUND));

        if (!memberRepository.existsByConversationIdAndUserId(conversationId, currentUserId)) {
            throw new AppException(ErrorCode.NOT_CONVERSATION_MEMBER);
        }

        return buildConversationDetail(conversation, currentUserId);
    }

    @Transactional(readOnly = true)
    public boolean isMember(Long conversationId, Long userId) {
        return memberRepository.existsByConversationIdAndUserId(conversationId, userId);
    }

    private ConversationResponse buildConversationDetail(Conversation conversation, Long currentUserId) {
        List<Long> ids = List.of(conversation.getId());
        List<ConversationMember> members = memberRepository.findAllByConversationIdWithUser(conversation.getId());

        MessageResponse lastMessage = messageRepository.findLatestMessagesByConversationIds(ids)
                .stream()
                .findFirst()
                .map(messageMapper::toResponse)
                .orElse(null);

        long unreadCount = messageRepository.countUnreadByConversationIdsAndUserId(ids, currentUserId)
                .stream()
                .findFirst()
                .map(row -> (Long) row[1])
                .orElse(0L);

        return mapToConversationResponse(conversation, currentUserId, members, lastMessage, unreadCount);
    }

    private ConversationResponse mapToConversationResponse(
            Conversation conversation,
            Long currentUserId,
            List<ConversationMember> members,
            MessageResponse lastMessage,
            long unreadCount
    ) {
        List<ConversationMemberResponse> memberResponses = members.stream()
                .map(m -> ConversationMemberResponse.builder()
                        .user(userMapper.toResponse(m.getUser()))
                        .joinedAt(m.getJoinedAt())
                        .lastReadAt(m.getLastReadAt())
                        .build())
                .toList();

        UserResponse otherUser = null;
        if (conversation.getType() == ConversationType.DIRECT) {
            otherUser = members.stream()
                    .map(ConversationMember::getUser)
                    .filter(u -> !u.getId().equals(currentUserId))
                    .findFirst()
                    .map(userMapper::toResponse)
                    .orElse(null);
        }

        String displayName = conversation.getName();
        if ((displayName == null || displayName.isBlank()) && otherUser != null) {
            displayName = otherUser.getDisplayName();
        }

        return ConversationResponse.builder()
                .id(conversation.getId())
                .type(conversation.getType())
                .name(displayName)
                .otherUser(otherUser)
                .members(memberResponses)
                .lastMessage(lastMessage)
                .unreadCount(unreadCount)
                .createdAt(conversation.getCreatedAt())
                .updatedAt(conversation.getUpdatedAt())
                .build();
    }
}
