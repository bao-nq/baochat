package com.realtimechat.conversation.repository;

import com.realtimechat.conversation.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    @Query("""
            SELECT c FROM Conversation c
            WHERE c.type = com.realtimechat.conversation.entity.ConversationType.DIRECT
              AND EXISTS (
                  SELECT 1 FROM ConversationMember m1
                  WHERE m1.conversation = c AND m1.user.id = :userAId
              )
              AND EXISTS (
                  SELECT 1 FROM ConversationMember m2
                  WHERE m2.conversation = c AND m2.user.id = :userBId
              )
            """)
    Optional<Conversation> findDirectConversationBetweenUsers(
            @Param("userAId") Long userAId,
            @Param("userBId") Long userBId
    );

    @Query("""
            SELECT c FROM Conversation c
            JOIN ConversationMember cm ON cm.conversation = c
            WHERE cm.user.id = :userId
            ORDER BY c.updatedAt DESC, c.id DESC
            """)
    List<Conversation> findAllByMemberUserIdOrderByUpdatedAtDesc(@Param("userId") Long userId);
}
