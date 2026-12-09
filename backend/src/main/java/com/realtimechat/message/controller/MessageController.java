package com.realtimechat.message.controller;

import com.realtimechat.common.ApiResponse;
import com.realtimechat.common.PageResponse;
import com.realtimechat.message.dto.MessageResponse;
import com.realtimechat.message.dto.ReadReceiptResponse;
import com.realtimechat.message.service.MessageService;
import com.realtimechat.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/conversations/{conversationId}")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    @GetMapping("/messages")
    public ResponseEntity<ApiResponse<PageResponse<MessageResponse>>> getMessages(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable("conversationId") Long conversationId,
            @RequestParam(name = "page", defaultValue = "0") int page,
            @RequestParam(name = "size", defaultValue = "30") int size
    ) {
        PageResponse<MessageResponse> messages = messageService.getMessages(
                conversationId,
                currentUser.getId(),
                page,
                size
        );
        return ResponseEntity.ok(ApiResponse.ok("Tải lịch sử tin nhắn thành công.", messages));
    }

    @PostMapping("/read")
    public ResponseEntity<ApiResponse<ReadReceiptResponse>> markAsRead(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable("conversationId") Long conversationId
    ) {
        ReadReceiptResponse receipt = messageService.markAsRead(conversationId, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Đã đánh dấu đọc tin nhắn.", receipt));
    }
}
