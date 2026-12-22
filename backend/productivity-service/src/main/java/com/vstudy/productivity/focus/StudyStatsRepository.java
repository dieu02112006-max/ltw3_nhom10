package com.vstudy.productivity.focus;

import java.time.LocalDate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface StudyStatsRepository extends JpaRepository<StudyStats, StudyStatsId> {
    @Modifying
    @Query(value = """
            INSERT INTO study_stats (user_id, stat_date, total_focus_minutes, completed_sessions)
            VALUES (:userId, :statDate, :focusMinutes, 1)
            ON DUPLICATE KEY UPDATE
                total_focus_minutes = total_focus_minutes + VALUES(total_focus_minutes),
                completed_sessions = completed_sessions + 1
            """, nativeQuery = true)
    int addCompletedFocus(
            @Param("userId") Long userId,
            @Param("statDate") LocalDate statDate,
            @Param("focusMinutes") int focusMinutes);
}
