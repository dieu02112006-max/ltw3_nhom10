package com.vstudy.realtime.pomodoro;

public enum PomodoroPhase {
    FOCUS(25 * 60),
    SHORT_BREAK(5 * 60),
    LONG_BREAK(15 * 60);

    private final long durationSeconds;

    PomodoroPhase(long durationSeconds) {
        this.durationSeconds = durationSeconds;
    }

    public long durationSeconds() {
        return durationSeconds;
    }
}
