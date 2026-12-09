package com.realtimechat.conversation.dto;

import com.realtimechat.conversation.entity.ConversationType;
import com.realtimechat.message.dto.MessageResponse;
import com.realtimechat.user.dto.UserResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConversationResponse {

    private Long id;
    private ConversationType type;
    private String name;
    private UserResponse otherUser;
    private List<ConversationMemberResponse> members;
    private MessageResponse lastMessage;
    private long unreadCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
