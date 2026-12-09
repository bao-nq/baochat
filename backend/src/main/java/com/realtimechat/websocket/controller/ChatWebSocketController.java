package com.realtimechat.websocket.controller;

import com.realtimechat.conversation.repository.ConversationMemberRepository;
import com.realtimechat.exception.AppException;
import com.realtimechat.exception.ErrorCode;
import com.realtimechat.exception.ErrorResponse;
import com.realtimechat.message.dto.MessageResponse;
import com.realtimechat.message.service.MessageService;
import com.realtimechat.security.UserPrincipal;
import com.realtimechat.websocket.dto.ChatReadRequest;
import com.realtimechat.websocket.dto.ChatSendRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageExceptionHandler;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.support.MethodArgumentNotValidException;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.annotation.SendToUser;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.validation.FieldError;

import java.security.Principal;
import java.util.LinkedHashMap;
import java.util.Map;

@Slf4j
@Controller
@RequiredArgsConstructor
public class ChatWebSocketController {

    private final MessageService messageService;
    private final ConversationMemberRepository memberRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/chat.send")
    public void sendMessage(@Valid @Payload ChatSendRequest request, Principal principal) {
        UserPrincipal sender = extractPrincipal(principal);

        // Lưu message vào database trước khi phát tới các thành viên
        MessageResponse savedMessage = messageService.sendMessage(
                request.getConversationId(),
                sender.getId(),
                request.getContent()
        );

        messagingTemplate.convertAndSend(
                "/topic/conversations/" + savedMessage.getConversationId(),
                savedMessage
        );

        // Thông báo tới kênh riêng từng thành viên để cập nhật sidebar tức thì (kể cả hội thoại mới)
        memberRepository.findAllByConversationIdWithUser(savedMessage.getConversationId())
                .forEach(member -> messagingTemplate.convertAndSend(
                        "/topic/users/" + member.getUser().getId() + "/messages",
                        savedMessage
                ));
    }

    @MessageMapping("/chat.read")
    public void markAsRead(@Valid @Payload ChatReadRequest request, Principal principal) {
        UserPrincipal user = extractPrincipal(principal);
        messageService.markAsRead(request.getConversationId(), user.getId());
    }

    @MessageExceptionHandler(AppException.class)
    @SendToUser("/queue/errors")
    public ErrorResponse handleAppException(AppException ex) {
        return ErrorResponse.of(ex.getErrorCode(), ex.getMessage(), null);
    }

    @MessageExceptionHandler(MethodArgumentNotValidException.class)
    @SendToUser("/queue/errors")
    public ErrorResponse handleValidationException(MethodArgumentNotValidException ex) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        if (ex.getBindingResult() != null) {
            for (FieldError err : ex.getBindingResult().getFieldErrors()) {
                fieldErrors.putIfAbsent(err.getField(), err.getDefaultMessage());
            }
        }
        return ErrorResponse.of(
                ErrorCode.VALIDATION_ERROR,
                ErrorCode.VALIDATION_ERROR.getDefaultMessage(),
                fieldErrors
        );
    }

    @MessageExceptionHandler(Exception.class)
    @SendToUser("/queue/errors")
    public ErrorResponse handleGenericException(Exception ex) {
        log.error("Lỗi xử lý WebSocket STOMP: {}", ex.getMessage(), ex);
        return ErrorResponse.of(ErrorCode.INTERNAL_SERVER_ERROR);
    }

    private UserPrincipal extractPrincipal(Principal principal) {
        if (principal instanceof Authentication auth && auth.getPrincipal() instanceof UserPrincipal userPrincipal) {
            return userPrincipal;
        }
        throw new AppException(ErrorCode.UNAUTHORIZED);
    }
}
