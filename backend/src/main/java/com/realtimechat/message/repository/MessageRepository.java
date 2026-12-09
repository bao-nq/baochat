package com.realtimechat.message.repository;

import com.realtimechat.message.entity.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {

    @EntityGraph(attributePaths = {"sender"})
    Page<Message> findByConversationIdAndDeletedAtIsNull(Long conversationId, Pageable pageable);

    @EntityGraph(attributePaths = {"sender", "conversation"})
    @Query("""
            SELECT m FROM Message m
            WHERE m.id IN (
                SELECT MAX(m2.id) FROM Message m2
                WHERE m2.conversation.id IN :conversationIds
                  AND m2.deletedAt IS NULL
                GROUP BY m2.conversation.id
            )
            """)
    List<Message> findLatestMessagesByConversationIds(@Param("conversationIds") List<Long> conversationIds);

    @Query("""
            SELECT m.conversation.id, COUNT(m.id)
            FROM Message m
            JOIN ConversationMember cm
              ON cm.conversation.id = m.conversation.id
             AND cm.user.id = :userId
            WHERE m.conversation.id IN :conversationIds
              AND m.deletedAt IS NULL
              AND m.sender.id <> :userId
              AND (cm.lastReadAt IS NULL OR m.createdAt > cm.lastReadAt)
            GROUP BY m.conversation.id
            """)
    List<Object[]> countUnreadByConversationIdsAndUserId(
            @Param("conversationIds") List<Long> conversationIds,
            @Param("userId") Long userId
    );
}
