package com.realtimechat.websocket;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.realtimechat.auth.dto.RegisterRequest;
import com.realtimechat.conversation.dto.CreateConversationRequest;
import com.realtimechat.conversation.repository.ConversationRepository;
import com.realtimechat.exception.ErrorResponse;
import com.realtimechat.message.dto.MessageResponse;
import com.realtimechat.message.repository.MessageRepository;
import com.realtimechat.user.repository.UserRepository;
import com.realtimechat.websocket.dto.ChatSendRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.http.MediaType;
import org.springframework.messaging.converter.MappingJackson2MessageConverter;
import org.springframework.messaging.simp.stomp.StompFrameHandler;
import org.springframework.messaging.simp.stomp.StompHeaders;
import org.springframework.messaging.simp.stomp.StompSession;
import org.springframework.messaging.simp.stomp.StompSessionHandlerAdapter;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.web.socket.WebSocketHttpHeaders;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.messaging.WebSocketStompClient;
import org.springframework.web.socket.sockjs.client.SockJsClient;
import org.springframework.web.socket.sockjs.client.Transport;
import org.springframework.web.socket.sockjs.client.WebSocketTransport;

import java.lang.reflect.Type;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureMockMvc
@ActiveProfiles("test")
class WebSocketIntegrationTest {

    @LocalServerPort
    private int port;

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

    @BeforeEach
    void setUp() {
        messageRepository.deleteAll();
        conversationRepository.deleteAll();
        userRepository.deleteAll();
    }

    private WebSocketStompClient createStompClient() {
        List<Transport> transports = List.of(new WebSocketTransport(new StandardWebSocketClient()));
        SockJsClient sockJsClient = new SockJsClient(transports);
        WebSocketStompClient stompClient = new WebSocketStompClient(sockJsClient);
        MappingJackson2MessageConverter converter = new MappingJackson2MessageConverter();
        converter.setObjectMapper(objectMapper);
        stompClient.setMessageConverter(converter);
        return stompClient;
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
    void twoUsersExchangeMessagesRealtime_andPersistedInDatabase() throws Exception {
        AuthUser alice = registerUser("alice", "alice@example.com", "Alice");
        AuthUser bob = registerUser("bob", "bob@example.com", "Bob");
        AuthUser charlie = registerUser("charlie", "charlie@example.com", "Charlie");

        MvcResult convoRes = mockMvc.perform(post("/api/v1/conversations")
                        .header("Authorization", "Bearer " + alice.token())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new CreateConversationRequest(bob.id()))))
                .andExpect(status().isOk())
                .andReturn();

        long convoId = objectMapper.readTree(convoRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        String wsUrl = "http://localhost:" + port + "/ws";
        WebSocketStompClient aliceClient = createStompClient();
        WebSocketStompClient bobClient = createStompClient();
        WebSocketStompClient charlieClient = createStompClient();
        WebSocketStompClient unauthClient = createStompClient();

        // 1. Unauthenticated connection fails
        assertThatThrownBy(() -> unauthClient.connectAsync(
                wsUrl,
                new StompSessionHandlerAdapter() {}
        ).get(5, TimeUnit.SECONDS)).isInstanceOf(Exception.class);

        // 2. Connect Alice, Bob, Charlie with valid JWTs
        StompHeaders aliceHeaders = new StompHeaders();
        aliceHeaders.add("Authorization", "Bearer " + alice.token());
        StompSession aliceSession = aliceClient.connectAsync(wsUrl, new WebSocketHttpHeaders(), aliceHeaders, new StompSessionHandlerAdapter() {})
                .get(5, TimeUnit.SECONDS);

        StompHeaders bobHeaders = new StompHeaders();
        bobHeaders.add("Authorization", "Bearer " + bob.token());
        StompSession bobSession = bobClient.connectAsync(wsUrl, new WebSocketHttpHeaders(), bobHeaders, new StompSessionHandlerAdapter() {})
                .get(5, TimeUnit.SECONDS);

        StompHeaders charlieHeaders = new StompHeaders();
        charlieHeaders.add("Authorization", "Bearer " + charlie.token());
        StompSession charlieSession = charlieClient.connectAsync(wsUrl, new WebSocketHttpHeaders(), charlieHeaders, new StompSessionHandlerAdapter() {})
                .get(5, TimeUnit.SECONDS);

        // 3. Bob subscribes to conversation topic
        CompletableFuture<MessageResponse> receivedByBob = new CompletableFuture<>();
        bobSession.subscribe("/topic/conversations/" + convoId, new StompFrameHandler() {
            @Override
            public Type getPayloadType(StompHeaders headers) {
                return MessageResponse.class;
            }

            @Override
            public void handleFrame(StompHeaders headers, Object payload) {
                receivedByBob.complete((MessageResponse) payload);
            }
        });

        // 4. Charlie subscribes to /user/queue/errors and attempts unauthorized send
        CompletableFuture<ErrorResponse> charlieError = new CompletableFuture<>();
        charlieSession.subscribe("/user/queue/errors", new StompFrameHandler() {
            @Override
            public Type getPayloadType(StompHeaders headers) {
                return ErrorResponse.class;
            }

            @Override
            public void handleFrame(StompHeaders headers, Object payload) {
                charlieError.complete((ErrorResponse) payload);
            }
        });

        Thread.sleep(200);
        charlieSession.send("/app/chat.send", new ChatSendRequest(convoId, "Tin nhắn trái phép"));
        ErrorResponse err = charlieError.get(5, TimeUnit.SECONDS);
        assertThat(err.getCode()).isEqualTo("NOT_CONVERSATION_MEMBER");

        // 5. Alice sends valid message -> Bob receives it in real time
        aliceSession.send("/app/chat.send", new ChatSendRequest(convoId, "Chào Bob nhé!"));
        MessageResponse msg = receivedByBob.get(5, TimeUnit.SECONDS);
        assertThat(msg.getContent()).isEqualTo("Chào Bob nhé!");
        assertThat(msg.getSenderId()).isEqualTo(alice.id());
        assertThat(msg.getConversationId()).isEqualTo(convoId);

        // 6. Verify persisted in database when reloading via REST API
        mockMvc.perform(get("/api/v1/conversations/" + convoId + "/messages")
                        .header("Authorization", "Bearer " + bob.token()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].content").value("Chào Bob nhé!"))
                .andExpect(jsonPath("$.data.totalElements").value(1));

        aliceSession.disconnect();
        bobSession.disconnect();
        charlieSession.disconnect();
    }

    private record AuthUser(Long id, String token) {
    }
}
