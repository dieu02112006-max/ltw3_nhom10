package com.vstudy.productivity.focus;

import java.time.LocalDateTime;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PomodoroSessionRepository extends JpaRepository<PomodoroSession, Long> {
    @Modifying
    @Query(value = """
            INSERT IGNORE INTO pomodoro_sessions
                (user_id, room_id, focus_minutes, break_minutes, started_at, ended_at, completed)
            VALUES
                (:userId, :roomId, :focusMinutes, :breakMinutes, :startedAt, :endedAt, TRUE)
            """, nativeQuery = true)
    int insertIfAbsent(
            @Param("userId") Long userId,
            @Param("roomId") Long roomId,
            @Param("focusMinutes") int focusMinutes,
            @Param("breakMinutes") int breakMinutes,
            @Param("startedAt") LocalDateTime startedAt,
            @Param("endedAt") LocalDateTime endedAt);
}
