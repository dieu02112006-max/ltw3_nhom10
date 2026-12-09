package com.vstudy.realtime.pomodoro;

import java.time.Instant;

public record PomodoroState(
        Long roomId,
        PomodoroPhase phase,
        boolean running,
        long remainingSeconds,
        long phaseDurationSeconds,
        Instant endsAt,
        Instant focusStartedAt,
        Long startedByUserId) {
}
