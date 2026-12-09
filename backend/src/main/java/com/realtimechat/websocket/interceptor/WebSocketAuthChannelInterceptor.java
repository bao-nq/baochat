package com.realtimechat.websocket.interceptor;

import com.realtimechat.conversation.repository.ConversationMemberRepository;
import com.realtimechat.exception.AppException;
import com.realtimechat.exception.ErrorCode;
import com.realtimechat.security.CustomUserDetailsService;
import com.realtimechat.security.JwtService;
import com.realtimechat.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.security.Principal;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Slf4j
@Component
@RequiredArgsConstructor
public class WebSocketAuthChannelInterceptor implements ChannelInterceptor {

    private static final String BEARER_PREFIX = "Bearer ";
    private static final Pattern CONVERSATION_TOPIC_PATTERN =
            Pattern.compile("^/topic/conversations/(\\d+)(?:/.*)?$");
    private static final Pattern USER_TOPIC_PATTERN =
            Pattern.compile("^/topic/users/(\\d+)(?:/.*)?$");

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;
    private final ConversationMemberRepository memberRepository;

    @Override
    public Message<?> preSend(@NonNull Message<?> message, @NonNull MessageChannel channel) {
        StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null || accessor.getCommand() == null) {
            return message;
        }

        StompCommand command = accessor.getCommand();
        if (StompCommand.CONNECT.equals(command)) {
            handleConnect(accessor);
        } else if (StompCommand.SUBSCRIBE.equals(command)) {
            handleSubscribe(accessor);
        } else if (StompCommand.SEND.equals(command)) {
            extractAuthenticatedPrincipal(accessor.getUser());
        }

        return message;
    }

    private void handleConnect(StompHeaderAccessor accessor) {
        String token = resolveToken(accessor);
        if (!StringUtils.hasText(token) || !jwtService.validateToken(token)) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }

        Long userId = jwtService.extractUserId(token);
        UserPrincipal principal = userDetailsService.loadUserById(userId);
        UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                principal,
                null,
                principal.getAuthorities()
        );
        accessor.setUser(authentication);
    }

    private void handleSubscribe(StompHeaderAccessor accessor) {
        UserPrincipal principal = extractAuthenticatedPrincipal(accessor.getUser());
        String destination = accessor.getDestination();
        if (!StringUtils.hasText(destination)) {
            throw new AppException(ErrorCode.ACCESS_DENIED);
        }

        Matcher convoMatcher = CONVERSATION_TOPIC_PATTERN.matcher(destination);
        if (convoMatcher.matches()) {
            Long conversationId = Long.parseLong(convoMatcher.group(1));
            if (!memberRepository.existsByConversationIdAndUserId(conversationId, principal.getId())) {
                log.warn("User {} bị từ chối subscribe vào conversation {}", principal.getId(), conversationId);
                throw new AppException(ErrorCode.NOT_CONVERSATION_MEMBER);
            }
            return;
        }

        Matcher userMatcher = USER_TOPIC_PATTERN.matcher(destination);
        if (userMatcher.matches()) {
            Long targetUserId = Long.parseLong(userMatcher.group(1));
            if (!targetUserId.equals(principal.getId())) {
                throw new AppException(ErrorCode.ACCESS_DENIED);
            }
        }
    }

    private UserPrincipal extractAuthenticatedPrincipal(Principal user) {
        if (user instanceof Authentication authentication && authentication.getPrincipal() instanceof UserPrincipal principal) {
            return principal;
        }
        throw new AppException(ErrorCode.UNAUTHORIZED);
    }

    private String resolveToken(StompHeaderAccessor accessor) {
        String authHeader = accessor.getFirstNativeHeader("Authorization");
        if (!StringUtils.hasText(authHeader)) {
            authHeader = accessor.getFirstNativeHeader("authorization");
        }
        if (StringUtils.hasText(authHeader) && authHeader.startsWith(BEARER_PREFIX)) {
            return authHeader.substring(BEARER_PREFIX.length()).trim();
        }
        String rawToken = accessor.getFirstNativeHeader("token");
        return StringUtils.hasText(rawToken) ? rawToken.trim() : null;
    }
}
