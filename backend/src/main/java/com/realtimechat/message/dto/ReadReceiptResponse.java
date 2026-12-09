package com.realtimechat.message.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReadReceiptResponse {

    private Long conversationId;
    private Long userId;
    private LocalDateTime lastReadAt;
}
