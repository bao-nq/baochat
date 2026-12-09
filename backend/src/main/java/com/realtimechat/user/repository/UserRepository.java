package com.realtimechat.user.repository;

import com.realtimechat.user.entity.User;
import com.realtimechat.user.entity.UserStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByUsername(String username);

    boolean existsByEmail(String email);

    boolean existsByUsername(String username);

    Page<User> findByIdNot(Long currentUserId, Pageable pageable);

    @Query("""
            SELECT u FROM User u
            WHERE u.id <> :currentUserId
              AND (LOWER(u.username) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(u.displayName) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    Page<User> searchUsersExcludingCurrent(
            @Param("currentUserId") Long currentUserId,
            @Param("keyword") String keyword,
            Pageable pageable
    );

    @Modifying
    @Query("UPDATE User u SET u.status = :status, u.updatedAt = :updatedAt WHERE u.id = :userId")
    void updateStatus(@Param("userId") Long userId, @Param("status") UserStatus status, @Param("updatedAt") LocalDateTime updatedAt);
}
