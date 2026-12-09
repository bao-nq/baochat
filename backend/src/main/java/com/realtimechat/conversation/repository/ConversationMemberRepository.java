package com.realtimechat.conversation.repository;

import com.realtimechat.conversation.entity.ConversationMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConversationMemberRepository extends JpaRepository<ConversationMember, Long> {

    boolean existsByConversationIdAndUserId(Long conversationId, Long userId);

    Optional<ConversationMember> findByConversationIdAndUserId(Long conversationId, Long userId);

    @Query("""
            SELECT cm FROM ConversationMember cm
            JOIN FETCH cm.user
            WHERE cm.conversation.id = :conversationId
            """)
    List<ConversationMember> findAllByConversationIdWithUser(@Param("conversationId") Long conversationId);

    @Query("""
            SELECT cm FROM ConversationMember cm
            JOIN FETCH cm.user
            WHERE cm.conversation.id IN :conversationIds
            """)
    List<ConversationMember> findAllByConversationIdsWithUser(@Param("conversationIds") List<Long> conversationIds);
}
