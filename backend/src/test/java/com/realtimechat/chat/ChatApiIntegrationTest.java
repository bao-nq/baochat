package com.realtimechat.chat;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.realtimechat.auth.dto.RegisterRequest;
import com.realtimechat.conversation.dto.CreateConversationRequest;
import com.realtimechat.conversation.repository.ConversationRepository;
import com.realtimechat.message.repository.MessageRepository;
import com.realtimechat.message.service.MessageService;
import com.realtimechat.user.dto.UpdateProfileRequest;
import com.realtimechat.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ChatApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private MessageService messageService;

    @BeforeEach
    void setUp() {
        messageRepository.deleteAll();
        conversationRepository.deleteAll();
        userRepository.deleteAll();
    }

    private AuthUser registerUser(String username, String email, String displayName) throws Exception {
        RegisterRequest req = new RegisterRequest(username, email, "Password123", displayName);
        MvcResult res = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andReturn();

        JsonNode data = objectMapper.readTree(res.getResponse().getContentAsString()).path("data");
        return new AuthUser(data.path("user").path("id").asLong(), data.path("token").asText());
    }

    @Test
    void searchUsersAndUpdateProfile() throws Exception {
        AuthUser alice = registerUser("alice", "alice@example.com", "Alice Nguyen");
        registerUser("bob", "bob@example.com", "Bob Tran");

        mockMvc.perform(get("/api/v1/users")
                        .param("query", "bob")
                        .header("Authorization", "Bearer " + alice.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(1)))
                .andExpect(jsonPath("$.data.content[0].username").value("bob"));

        UpdateProfileRequest updateReq = new UpdateProfileRequest("Alice Updated", "https://example.com/avatar.png");
        mockMvc.perform(put("/api/v1/users/me")
                        .header("Authorization", "Bearer " + alice.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.displayName").value("Alice Updated"))
                .andExpect(jsonPath("$.data.avatarUrl").value("https://example.com/avatar.png"));
    }

    @Test
    void createDirectConversation_preventsDuplicates_andBlocksNonMembers() throws Exception {
        AuthUser alice = registerUser("alice", "alice@example.com", "Alice");
        AuthUser bob = registerUser("bob", "bob@example.com", "Bob");
        AuthUser charlie = registerUser("charlie", "charlie@example.com", "Charlie");

        CreateConversationRequest createReq = new CreateConversationRequest(bob.id());
        MvcResult firstRes = mockMvc.perform(post("/api/v1/conversations")
                        .header("Authorization", "Bearer " + alice.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.otherUser.id").value(bob.id()))
                .andReturn();

        long convoId = objectMapper.readTree(firstRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // Bob tries to create a direct conversation with Alice -> returns the exact same conversation
        CreateConversationRequest dupReq = new CreateConversationRequest(alice.id());
        mockMvc.perform(post("/api/v1/conversations")
                        .header("Authorization", "Bearer " + bob.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dupReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(convoId));

        assertThat(conversationRepository.count()).isEqualTo(1);

        // Charlie cannot access Alice-Bob conversation or its messages
        mockMvc.perform(get("/api/v1/conversations/" + convoId)
                        .header("Authorization", "Bearer " + charlie.token()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("NOT_CONVERSATION_MEMBER"));

        mockMvc.perform(get("/api/v1/conversations/" + convoId + "/messages")
                        .header("Authorization", "Bearer " + charlie.token()))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("NOT_CONVERSATION_MEMBER"));
    }

    @Test
    void messageHistoryPagination_andReadStatus() throws Exception {
        AuthUser alice = registerUser("alice", "alice@example.com", "Alice");
        AuthUser bob = registerUser("bob", "bob@example.com", "Bob");

        MvcResult convoRes = mockMvc.perform(post("/api/v1/conversations")
                        .header("Authorization", "Bearer " + alice.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateConversationRequest(bob.id()))))
                .andExpect(status().isOk())
                .andReturn();

        long convoId = objectMapper.readTree(convoRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        for (int i = 1; i <= 5; i++) {
            messageService.sendMessage(convoId, alice.id(), "Tin nhắn số " + i);
        }

        // Bob has 5 unread messages
        mockMvc.perform(get("/api/v1/conversations")
                        .header("Authorization", "Bearer " + bob.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].unreadCount").value(5));

        // Page 0 size 3 returns 3 newest messages (5, 4, 3)
        mockMvc.perform(get("/api/v1/conversations/" + convoId + "/messages")
                        .param("page", "0")
                        .param("size", "3")
                        .header("Authorization", "Bearer " + bob.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(3)))
                .andExpect(jsonPath("$.data.totalElements").value(5))
                .andExpect(jsonPath("$.data.totalPages").value(2))
                .andExpect(jsonPath("$.data.content[0].content").value("Tin nhắn số 5"));

        // Page 1 size 3 returns remaining 2 messages (2, 1)
        mockMvc.perform(get("/api/v1/conversations/" + convoId + "/messages")
                        .param("page", "1")
                        .param("size", "3")
                        .header("Authorization", "Bearer " + bob.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content", hasSize(2)))
                .andExpect(jsonPath("$.data.last").value(true));

        // Bob marks conversation as read -> unreadCount becomes 0
        mockMvc.perform(post("/api/v1/conversations/" + convoId + "/read")
                        .header("Authorization", "Bearer " + bob.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.conversationId").value(convoId))
                .andExpect(jsonPath("$.data.userId").value(bob.id()));

        mockMvc.perform(get("/api/v1/conversations")
                        .header("Authorization", "Bearer " + bob.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].unreadCount").value(0));
    }

    private record AuthUser(Long id, String token) {
    }
}
