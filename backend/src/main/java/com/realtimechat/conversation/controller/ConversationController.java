package com.realtimechat.conversation.controller;

import com.realtimechat.common.ApiResponse;
import com.realtimechat.conversation.dto.ConversationResponse;
import com.realtimechat.conversation.dto.CreateConversationRequest;
import com.realtimechat.conversation.service.ConversationService;
import com.realtimechat.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/conversations")
@RequiredArgsConstructor
public class ConversationController {

    private final ConversationService conversationService;

    @PostMapping
    public ResponseEntity<ApiResponse<ConversationResponse>> createOrGetDirectConversation(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @Valid @RequestBody CreateConversationRequest request
    ) {
        ConversationResponse conversation = conversationService.createOrGetDirectConversation(
                currentUser.getId(),
                request.getTargetUserId()
        );
        return ResponseEntity.ok(ApiResponse.ok("Tạo hoặc mở cuộc hội thoại thành công.", conversation));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ConversationResponse>>> getMyConversations(
            @AuthenticationPrincipal UserPrincipal currentUser
    ) {
        List<ConversationResponse> conversations = conversationService.getUserConversations(currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Tải danh sách cuộc hội thoại thành công.", conversations));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ConversationResponse>> getConversationDetails(
            @AuthenticationPrincipal UserPrincipal currentUser,
            @PathVariable("id") Long id
    ) {
        ConversationResponse conversation = conversationService.getConversationById(id, currentUser.getId());
        return ResponseEntity.ok(ApiResponse.ok("Tải chi tiết cuộc hội thoại thành công.", conversation));
    }
}
