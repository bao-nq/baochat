package com.realtimechat.conversation.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateConversationRequest {

    @NotNull(message = "Vui lòng chọn người dùng để bắt đầu cuộc trò chuyện.")
    private Long targetUserId;
}
