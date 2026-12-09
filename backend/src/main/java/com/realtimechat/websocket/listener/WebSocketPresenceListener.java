package com.realtimechat.websocket.listener;

import com.realtimechat.security.UserPrincipal;
import com.realtimechat.user.entity.UserStatus;
import com.realtimechat.user.service.UserService;
import com.realtimechat.websocket.dto.PresenceEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketPresenceListener {

    private final ConcurrentHashMap<Long, Set<String>> activeUserSessions = new ConcurrentHashMap<>();
    private final UserService userService;
    private final SimpMessagingTemplate messagingTemplate;

    @EventListener
    public void handleSessionConnected(SessionConnectedEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        UserPrincipal principal = extractPrincipal(accessor.getUser());
        String sessionId = accessor.getSessionId();
        if (principal == null || sessionId == null) {
            return;
        }

        Long userId = principal.getId();
        Set<String> sessions = activeUserSessions.computeIfAbsent(userId, k -> ConcurrentHashMap.newKeySet());
        boolean becameOnline = sessions.isEmpty();
        sessions.add(sessionId);

        if (becameOnline) {
            userService.updateStatus(userId, UserStatus.ONLINE);
            broadcastPresence(userId, UserStatus.ONLINE);
        }
    }

    @EventListener
    public void handleSessionDisconnect(SessionDisconnectEvent event) {
        StompHeaderAccessor accessor = StompHeaderAccessor.wrap(event.getMessage());
        UserPrincipal principal = extractPrincipal(accessor.getUser());
        String sessionId = accessor.getSessionId();
        if (principal == null || sessionId == null) {
            return;
        }

        Long userId = principal.getId();
        Set<String> sessions = activeUserSessions.get(userId);
        if (sessions != null) {
            sessions.remove(sessionId);
            if (sessions.isEmpty()) {
                activeUserSessions.remove(userId, sessions);
                userService.updateStatus(userId, UserStatus.OFFLINE);
                broadcastPresence(userId, UserStatus.OFFLINE);
            }
        }
    }

    private void broadcastPresence(Long userId, UserStatus status) {
        PresenceEvent payload = PresenceEvent.builder()
                .userId(userId)
                .status(status)
                .timestamp(LocalDateTime.now())
                .build();
        messagingTemplate.convertAndSend("/topic/presence", payload);
    }

    private UserPrincipal extractPrincipal(Principal user) {
        if (user instanceof Authentication auth && auth.getPrincipal() instanceof UserPrincipal principal) {
            return principal;
        }
        return null;
    }
}
