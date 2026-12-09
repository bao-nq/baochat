package com.realtimechat.conversation.dto;

import com.realtimechat.user.dto.UserResponse;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConversationMemberResponse {

    private UserResponse user;
    private LocalDateTime joinedAt;
    private LocalDateTime lastReadAt;
}
