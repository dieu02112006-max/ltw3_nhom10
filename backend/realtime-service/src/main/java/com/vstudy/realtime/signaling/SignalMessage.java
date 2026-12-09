package com.vstudy.realtime.signaling;

import com.fasterxml.jackson.databind.JsonNode;
import java.time.Instant;

public record SignalMessage(
        Long roomId,
        Long senderUserId,
        String type,
        JsonNode payload,
        Instant sentAt) {
}
