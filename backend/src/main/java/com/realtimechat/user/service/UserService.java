package com.realtimechat.user.service;

import com.realtimechat.common.PageResponse;
import com.realtimechat.exception.AppException;
import com.realtimechat.exception.ErrorCode;
import com.realtimechat.user.dto.UpdateProfileRequest;
import com.realtimechat.user.dto.UserResponse;
import com.realtimechat.user.entity.User;
import com.realtimechat.user.entity.UserStatus;
import com.realtimechat.user.mapper.UserMapper;
import com.realtimechat.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    @Transactional(readOnly = true)
    public User getEntityById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
    }

    @Transactional(readOnly = true)
    public UserResponse getById(Long userId) {
        return userMapper.toResponse(getEntityById(userId));
    }

    @Transactional(readOnly = true)
    public PageResponse<UserResponse> searchUsers(Long currentUserId, String query, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(Math.max(1, size), 50);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.ASC, "displayName"));

        Page<User> usersPage;
        if (query == null || query.trim().isEmpty()) {
            usersPage = userRepository.findByIdNot(currentUserId, pageable);
        } else {
            usersPage = userRepository.searchUsersExcludingCurrent(currentUserId, query.trim(), pageable);
        }

        return PageResponse.from(usersPage.map(userMapper::toResponse));
    }

    @Transactional
    public UserResponse updateProfile(Long currentUserId, UpdateProfileRequest request) {
        User user = getEntityById(currentUserId);
        user.setDisplayName(request.getDisplayName().trim());
        String avatar = request.getAvatarUrl();
        user.setAvatarUrl((avatar == null || avatar.trim().isEmpty()) ? null : avatar.trim());
        User saved = userRepository.save(user);
        return userMapper.toResponse(saved);
    }

    @Transactional
    public void updateStatus(Long userId, UserStatus status) {
        userRepository.updateStatus(userId, status, LocalDateTime.now());
    }
}
