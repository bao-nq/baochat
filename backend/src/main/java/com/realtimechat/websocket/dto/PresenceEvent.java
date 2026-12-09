package com.realtimechat.websocket.dto;

import com.realtimechat.user.entity.UserStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PresenceEvent {

    private Long userId;
    private UserStatus status;
    private LocalDateTime timestamp;
}
