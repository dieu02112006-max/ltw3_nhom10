package com.vstudy.realtime.chat;

import java.time.Instant;

public record ChatMessageResponse(
        Long id, Long roomId, Long userId, String senderName, String content, Instant sentAt) {
    static ChatMessageResponse from(ChatMessage message) {
        return new ChatMessageResponse(
                message.getId(),
                message.getRoomId(),
                message.getSenderId(),
                message.getSenderName(),
                message.getContent(),
                message.getSentAt());
    }
}
