package com.vstudy.realtime.pomodoro;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Duration;
import java.time.Instant;
import java.util.Set;
import java.util.UUID;
import java.util.function.Supplier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

@Service
public class PomodoroService {
    private static final Logger LOGGER = LoggerFactory.getLogger(PomodoroService.class);
    private static final String STATE_PREFIX = "pomodoro:room:";
    private static final String LOCK_PREFIX = "pomodoro:lock:";
    private static final Duration LOCK_TTL = Duration.ofSeconds(10);
    private static final DefaultRedisScript<Long> RELEASE_LOCK = new DefaultRedisScript<>(
            "if redis.call('get', KEYS[1]) == ARGV[1] then "
                    + "return redis.call('del', KEYS[1]) else return 0 end",
            Long.class);

    private final StringRedisTemplate redis;
    private final ObjectMapper objectMapper;
    private final FocusEventPublisher focusEventPublisher;
    private final SimpMessagingTemplate messagingTemplate;

    public PomodoroService(
            StringRedisTemplate redis,
            ObjectMapper objectMapper,
            FocusEventPublisher focusEventPublisher,
            SimpMessagingTemplate messagingTemplate) {
        this.redis = redis;
        this.objectMapper = objectMapper;
        this.focusEventPublisher = focusEventPublisher;
        this.messagingTemplate = messagingTemplate;
    }

    public PomodoroState execute(Long roomId, Long userId, PomodoroAction action) {
        if (action == null) {
            throw new IllegalArgumentException("Pomodoro action is required");
        }
        return withLock(roomId, () -> {
            Instant now = Instant.now();
            PomodoroState current = loadOrDefault(roomId);
            if (current.running() && !now.isBefore(current.endsAt())) {
                current = advance(current, now);
            } else if (current.running()) {
                current = withRemainingTime(current, now);
            }
            PomodoroState updated = switch (action) {
                case START, RESUME -> start(current, userId, now);
                case PAUSE -> pause(current, now);
                case RESET -> defaultState(roomId);
                case FOCUS -> selectPhase(roomId, userId, PomodoroPhase.FOCUS, now);
                case SHORT_BREAK -> selectPhase(roomId, userId, PomodoroPhase.SHORT_BREAK, now);
                case LONG_BREAK -> selectPhase(roomId, userId, PomodoroPhase.LONG_BREAK, now);
                case SYNC -> current;
            };
            if (action != PomodoroAction.SYNC || !updated.equals(loadOrDefault(roomId))) {
                save(updated);
            }
            return updated;
        }, false);
    }

    @Scheduled(fixedDelay = 1000)
    public void advanceExpiredTimers() {
        Set<String> keys = redis.keys(STATE_PREFIX + "*");
        if (keys == null) {
            return;
        }
        for (String key : keys) {
            try {
                Long roomId = Long.valueOf(key.substring(STATE_PREFIX.length()));
                PomodoroState transitioned = withLock(roomId, () -> {
                    PomodoroState state = loadOrDefault(roomId);
                    Instant now = Instant.now();
                    if (state.running() && !now.isBefore(state.endsAt())) {
                        PomodoroState next = advance(state, now);
                        save(next);
                        return next;
                    }
                    return null;
                }, true);
                if (transitioned != null) {
                    messagingTemplate.convertAndSend(
                            "/topic/rooms/" + roomId + "/pomodoro", transitioned);
                }
            } catch (RuntimeException exception) {
                LOGGER.error("Failed to advance Pomodoro state for Redis key {}", key, exception);
            }
        }
    }

    private PomodoroState withRemainingTime(PomodoroState state, Instant now) {
        long remaining = Math.max(0, Duration.between(now, state.endsAt()).getSeconds());
        return new PomodoroState(
                state.roomId(),
                state.phase(),
                true,
                remaining,
                state.phaseDurationSeconds(),
                state.endsAt(),
                state.focusStartedAt(),
                state.startedByUserId());
    }

    private PomodoroState start(PomodoroState state, Long userId, Instant now) {
        if (state.running()) {
            return state;
        }
        Instant focusStartedAt = state.focusStartedAt();
        Long startedBy = state.startedByUserId();
        if (state.phase() == PomodoroPhase.FOCUS && focusStartedAt == null) {
            focusStartedAt = now;
            startedBy = userId;
        }
        long remaining = Math.max(1, state.remainingSeconds());
        return new PomodoroState(
                state.roomId(),
                state.phase(),
                true,
                remaining,
                state.phaseDurationSeconds(),
                now.plusSeconds(remaining),
                focusStartedAt,
                startedBy);
    }

    private PomodoroState pause(PomodoroState state, Instant now) {
        if (!state.running()) {
            return state;
        }
        long remaining = Math.max(0, Duration.between(now, state.endsAt()).getSeconds());
        return new PomodoroState(
                state.roomId(),
                state.phase(),
                false,
                remaining,
                state.phaseDurationSeconds(),
                null,
                state.focusStartedAt(),
                state.startedByUserId());
    }

    private PomodoroState selectPhase(
            Long roomId, Long userId, PomodoroPhase phase, Instant now) {
        PomodoroState selected = new PomodoroState(
                roomId,
                phase,
                true,
                phase.durationSeconds(),
                phase.durationSeconds(),
                now.plusSeconds(phase.durationSeconds()),
                phase == PomodoroPhase.FOCUS ? now : null,
                phase == PomodoroPhase.FOCUS ? userId : null);
        return selected;
    }

    private PomodoroState advance(PomodoroState finished, Instant now) {
        if (finished.phase() == PomodoroPhase.FOCUS) {
            focusEventPublisher.publish(finished, now);
        }
        PomodoroPhase nextPhase =
                finished.phase() == PomodoroPhase.FOCUS
                        ? PomodoroPhase.SHORT_BREAK
                        : PomodoroPhase.FOCUS;
        Instant nextFocusStartedAt = nextPhase == PomodoroPhase.FOCUS ? now : null;
        Long nextStartedBy = nextPhase == PomodoroPhase.FOCUS
                ? finished.startedByUserId()
                : null;
        return new PomodoroState(
                finished.roomId(),
                nextPhase,
                true,
                nextPhase.durationSeconds(),
                nextPhase.durationSeconds(),
                now.plusSeconds(nextPhase.durationSeconds()),
                nextFocusStartedAt,
                nextStartedBy);
    }

    private PomodoroState defaultState(Long roomId) {
        return new PomodoroState(
                roomId,
                PomodoroPhase.FOCUS,
                false,
                PomodoroPhase.FOCUS.durationSeconds(),
                PomodoroPhase.FOCUS.durationSeconds(),
                null,
                null,
                null);
    }

    private PomodoroState loadOrDefault(Long roomId) {
        String json = redis.opsForValue().get(stateKey(roomId));
        if (json == null) {
            return defaultState(roomId);
        }
        try {
            return objectMapper.readValue(json, PomodoroState.class);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Stored Pomodoro state is invalid for room " + roomId, exception);
        }
    }

    private void save(PomodoroState state) {
        try {
            redis.opsForValue().set(stateKey(state.roomId()), objectMapper.writeValueAsString(state));
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Could not serialize Pomodoro state", exception);
        }
    }

    private <T> T withLock(Long roomId, Supplier<T> work, boolean skipIfLocked) {
        String lockKey = LOCK_PREFIX + roomId;
        String token = UUID.randomUUID().toString();
        Boolean acquired = redis.opsForValue().setIfAbsent(lockKey, token, LOCK_TTL);
        if (!Boolean.TRUE.equals(acquired)) {
            if (skipIfLocked) {
                return null;
            }
            throw new IllegalStateException("Pomodoro state is currently being updated; retry the command");
        }
        try {
            return work.get();
        } finally {
            redis.execute(RELEASE_LOCK, java.util.List.of(lockKey), token);
        }
    }

    private static String stateKey(Long roomId) {
        return STATE_PREFIX + roomId;
    }
}
