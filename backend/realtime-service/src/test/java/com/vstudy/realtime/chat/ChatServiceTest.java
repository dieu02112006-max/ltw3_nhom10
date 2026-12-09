package com.vstudy.realtime.chat;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.vstudy.realtime.room.RoomAccessService;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageRequest;

@ExtendWith(MockitoExtension.class)
class ChatServiceTest {
    @Mock
    private ChatMessageRepository repository;

    @Mock
    private RoomAccessService roomAccessService;

    private ChatService chatService;

    @BeforeEach
    void setUp() {
        chatService = new ChatService(repository, roomAccessService);
    }

    @Test
    void historyReturnsMessagesInChronologicalOrderAndCapsLimit() {
        ChatMessage older = new ChatMessage(
                7L, 3L, "User 3", "older", Instant.parse("2026-01-01T10:00:00Z"));
        ChatMessage newer = new ChatMessage(
                7L, 4L, "User 4", "newer", Instant.parse("2026-01-01T10:01:00Z"));
        when(repository.findByRoomIdOrderBySentAtDesc(eq(7L), any(PageRequest.class)))
                .thenReturn(List.of(newer, older));

        List<ChatMessageResponse> result = chatService.history(7L, 3L, 500);

        assertEquals(List.of("older", "newer"), result.stream().map(ChatMessageResponse::content).toList());
        verify(repository).findByRoomIdOrderBySentAtDesc(7L, PageRequest.of(0, 100));
        verify(roomAccessService).requireAccess(7L, 3L);
    }

    @Test
    void sendRejectsBlankContentWithoutPersisting() {
        assertThrows(
                IllegalArgumentException.class,
                () -> chatService.send(7L, 3L, new ChatMessageRequest("  ")));

        verify(roomAccessService).requireAccess(7L, 3L);
        verify(repository, never()).save(any(ChatMessage.class));
    }

    @Test
    void sendStoresTheAuthenticatedUserAndANameSnapshot() {
        when(repository.save(any(ChatMessage.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ChatMessageResponse result =
                chatService.send(7L, 3L, new ChatMessageRequest("hello"));

        assertEquals(3L, result.userId());
        assertEquals("User 3", result.senderName());
        assertEquals("hello", result.content());
    }
}
