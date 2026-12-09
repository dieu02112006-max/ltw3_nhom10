package com.vstudy.realtime.chat;

import com.vstudy.realtime.room.RoomAccessService;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ChatService {
    private static final int MAX_HISTORY_SIZE = 100;
    private static final int MAX_MESSAGE_LENGTH = 500;
    private final ChatMessageRepository repository;
    private final RoomAccessService roomAccessService;

    public ChatService(ChatMessageRepository repository, RoomAccessService roomAccessService) {
        this.repository = repository;
        this.roomAccessService = roomAccessService;
    }

    @Transactional
    public ChatMessageResponse send(Long roomId, Long userId, ChatMessageRequest request) {
        roomAccessService.requireAccess(roomId, userId);
        if (request == null || request.content() == null || request.content().isBlank()) {
            throw new IllegalArgumentException("Message content is required");
        }
        String content = request.content().strip();
        if (content.length() > MAX_MESSAGE_LENGTH) {
            throw new IllegalArgumentException("Message content cannot exceed 500 characters");
        }
        return ChatMessageResponse.from(
                repository.save(new ChatMessage(
                        roomId, userId, "User " + userId, content, Instant.now())));
    }

    @Transactional(readOnly = true)
    public List<ChatMessageResponse> history(Long roomId, Long userId, int limit) {
        roomAccessService.requireAccess(roomId, userId);
        int boundedLimit = Math.max(1, Math.min(limit, MAX_HISTORY_SIZE));
        List<ChatMessage> newestFirst = repository.findByRoomIdOrderBySentAtDesc(
                roomId, PageRequest.of(0, boundedLimit));
        List<ChatMessageResponse> messages = new ArrayList<>(newestFirst.stream()
                .map(ChatMessageResponse::from)
                .toList());
        Collections.reverse(messages);
        return messages;
    }
}
