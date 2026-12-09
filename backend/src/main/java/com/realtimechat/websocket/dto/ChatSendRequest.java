package com.realtimechat.websocket.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ChatSendRequest {

    @NotNull(message = "Mã cuộc hội thoại không được để trống.")
    private Long conversationId;

    @NotBlank(message = "Nội dung tin nhắn không được để trống.")
    @Size(max = 4000, message = "Tin nhắn không được vượt quá 4000 ký tự.")
    private String content;
}
