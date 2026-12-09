package com.vstudy.realtime.presence;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

@Service
public class PresenceService {
    private static final String ROOM_USERS_PREFIX = "presence:room:";
    private static final String SESSION_ROOMS_PREFIX = "presence:session:";
    private static final String USER_SESSIONS_PREFIX = "presence:user:";
    private final StringRedisTemplate redis;

    public PresenceService(StringRedisTemplate redis) {
        this.redis = redis;
    }

    public PresenceSnapshot join(Long roomId, Long userId, String sessionId) {
        requireSession(sessionId);
        redis.opsForSet().add(sessionRoomsKey(sessionId), roomId.toString());
        redis.opsForSet().add(userSessionsKey(roomId, userId), sessionId);
        redis.opsForSet().add(roomUsersKey(roomId), userId.toString());
        return snapshot(roomId);
    }

    public PresenceSnapshot leave(Long roomId, Long userId, String sessionId) {
        requireSession(sessionId);
        redis.opsForSet().remove(sessionRoomsKey(sessionId), roomId.toString());
        removeSessionFromRoom(roomId, userId, sessionId);
        return snapshot(roomId);
    }

    public void disconnect(String sessionId, Long userId) {
        if (sessionId == null || userId == null) {
            return;
        }
        Set<String> roomIds = redis.opsForSet().members(sessionRoomsKey(sessionId));
        if (roomIds == null || roomIds.isEmpty()) {
            redis.delete(sessionRoomsKey(sessionId));
            return;
        }
        for (String roomIdValue : roomIds) {
            Long roomId = Long.valueOf(roomIdValue);
            removeSessionFromRoom(roomId, userId, sessionId);
        }
        redis.delete(sessionRoomsKey(sessionId));
    }

    public boolean isPresent(Long roomId, Long userId) {
        return Boolean.TRUE.equals(redis.opsForSet().isMember(roomUsersKey(roomId), userId.toString()));
    }

    public Set<String> roomsForSession(String sessionId) {
        Set<String> roomIds = redis.opsForSet().members(sessionRoomsKey(sessionId));
        return roomIds == null ? Set.of() : roomIds;
    }

    public PresenceSnapshot snapshot(Long roomId) {
        Set<String> userIds = redis.opsForSet().members(roomUsersKey(roomId));
        List<PresenceEntry> users = new ArrayList<>();
        if (userIds != null) {
            userIds.stream()
                    .map(Long::valueOf)
                    .sorted(Comparator.naturalOrder())
                    .map(userId -> new PresenceEntry(userId, "ONLINE"))
                    .forEach(users::add);
        }
        return new PresenceSnapshot(roomId, List.copyOf(users), Instant.now());
    }

    private static String roomUsersKey(Long roomId) {
        return ROOM_USERS_PREFIX + roomId + ":users";
    }

    private static String sessionRoomsKey(String sessionId) {
        return SESSION_ROOMS_PREFIX + sessionId + ":rooms";
    }

    private static String userSessionsKey(Long roomId, Long userId) {
        return USER_SESSIONS_PREFIX + roomId + ":" + userId + ":sessions";
    }

    private void removeSessionFromRoom(Long roomId, Long userId, String sessionId) {
        String sessionsKey = userSessionsKey(roomId, userId);
        redis.opsForSet().remove(sessionsKey, sessionId);
        Long remainingSessions = redis.opsForSet().size(sessionsKey);
        if (remainingSessions == null || remainingSessions == 0L) {
            redis.delete(sessionsKey);
            redis.opsForSet().remove(roomUsersKey(roomId), userId.toString());
        }
    }

    private static void requireSession(String sessionId) {
        if (sessionId == null || sessionId.isBlank()) {
            throw new IllegalArgumentException("WebSocket session is required for presence");
        }
    }
}
