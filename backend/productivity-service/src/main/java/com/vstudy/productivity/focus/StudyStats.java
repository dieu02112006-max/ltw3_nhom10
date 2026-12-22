package com.vstudy.productivity.focus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "study_stats")
@IdClass(StudyStatsId.class)
public class StudyStats {
    @Id
    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Id
    @Column(name = "stat_date", nullable = false)
    private LocalDate statDate;

    @Column(name = "total_focus_minutes", nullable = false)
    private int totalFocusMinutes;

    @Column(name = "completed_sessions", nullable = false)
    private int completedSessions;

    protected StudyStats() {
    }
}
