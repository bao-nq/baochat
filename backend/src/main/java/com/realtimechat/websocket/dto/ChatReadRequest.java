package com.realtimechat.websocket.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ChatReadRequest {

    @NotNull(message = "Mã cuộc hội thoại không được để trống.")
    private Long conversationId;
}
