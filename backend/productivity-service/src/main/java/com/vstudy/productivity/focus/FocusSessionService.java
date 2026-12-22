package com.vstudy.productivity.focus;

import com.vstudy.common.event.FocusSessionCompletedEvent;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FocusSessionService {
    private final PomodoroSessionRepository sessionRepository;
    private final StudyStatsRepository statsRepository;

    public FocusSessionService(
            PomodoroSessionRepository sessionRepository,
            StudyStatsRepository statsRepository) {
        this.sessionRepository = sessionRepository;
        this.statsRepository = statsRepository;
    }

    @Transactional
    public boolean recordCompleted(FocusSessionCompletedEvent event) {
        validate(event);
        LocalDateTime startedAt = LocalDateTime.ofInstant(event.startedAt(), ZoneOffset.UTC);
        LocalDateTime endedAt = LocalDateTime.ofInstant(event.endedAt(), ZoneOffset.UTC);
        int inserted = sessionRepository.insertIfAbsent(
                event.userId(),
                event.roomId(),
                event.durationMinutes(),
                event.breakDurationMinutes(),
                startedAt,
                endedAt);
        if (inserted == 0) {
            return false;
        }
        LocalDate statDate = event.startedAt().atZone(ZoneOffset.UTC).toLocalDate();
        statsRepository.addCompletedFocus(event.userId(), statDate, event.durationMinutes());
        return true;
    }

    private static void validate(FocusSessionCompletedEvent event) {
        if (event == null
                || event.userId() == null
                || event.userId() <= 0
                || (event.roomId() != null && event.roomId() <= 0)
                || event.startedAt() == null
                || event.endedAt() == null
                || event.endedAt().isBefore(event.startedAt())
                || event.durationMinutes() <= 0
                || event.durationMinutes() > 255
                || event.breakDurationMinutes() < 0
                || event.breakDurationMinutes() > 255) {
            throw new IllegalArgumentException("Invalid focus session completion event");
        }
    }
}
