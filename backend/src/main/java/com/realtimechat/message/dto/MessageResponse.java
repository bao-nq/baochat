package com.realtimechat.message.dto;

import com.realtimechat.message.entity.MessageType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageResponse {

    private Long id;
    private Long conversationId;
    private Long senderId;
    private String senderUsername;
    private String senderName;
    private String senderAvatarUrl;
    private String content;
    private MessageType messageType;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
