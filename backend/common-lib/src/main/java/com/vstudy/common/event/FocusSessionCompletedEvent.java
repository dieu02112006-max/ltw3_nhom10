package com.vstudy.common.event;
import java.time.Instant;
public record FocusSessionCompletedEvent(
        Long userId,
        Long roomId,
        Instant startedAt,
        Instant endedAt,
        int durationMinutes,
        int breakDurationMinutes) {
}
