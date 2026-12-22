package com.vstudy.productivity.focus;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.vstudy.common.event.FocusSessionCompletedEvent;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class FocusSessionServiceTest {
    private PomodoroSessionRepository sessionRepository;
    private StudyStatsRepository statsRepository;
    private FocusSessionService service;

    @BeforeEach
    void setUp() {
        sessionRepository = mock(PomodoroSessionRepository.class);
        statsRepository = mock(StudyStatsRepository.class);
        service = new FocusSessionService(sessionRepository, statsRepository);
    }

    @Test
    void persistsNewSessionAndUpdatesDailyTotals() {
        Instant start = Instant.parse("2026-12-22T10:00:00Z");
        Instant end = start.plusSeconds(1500);
        FocusSessionCompletedEvent event = new FocusSessionCompletedEvent(
                12L, 8L, start, end, 25, 5);
        when(sessionRepository.insertIfAbsent(
                12L, 8L, 25, 5,
                LocalDateTime.ofInstant(start, ZoneOffset.UTC),
                LocalDateTime.ofInstant(end, ZoneOffset.UTC)))
                .thenReturn(1);

        assertTrue(service.recordCompleted(event));
        verify(statsRepository).addCompletedFocus(12L, LocalDate.of(2026, 12, 22), 25);
    }

    @Test
    void duplicateSessionDoesNotIncrementStats() {
        Instant start = Instant.parse("2026-12-22T10:00:00Z");
        FocusSessionCompletedEvent event = new FocusSessionCompletedEvent(
                12L, 8L, start, start.plusSeconds(1500), 25, 5);
        when(sessionRepository.insertIfAbsent(
                12L, 8L, 25, 5,
                LocalDateTime.ofInstant(start, ZoneOffset.UTC),
                LocalDateTime.ofInstant(start.plusSeconds(1500), ZoneOffset.UTC)))
                .thenReturn(0);

        assertFalse(service.recordCompleted(event));
        verify(statsRepository, never()).addCompletedFocus(12L, LocalDate.of(2026, 12, 22), 25);
    }

    @Test
    void concurrentDeliveryOfSameEventUpdatesStatsOnlyOnce() throws Exception {
        Instant start = Instant.parse("2026-12-22T10:00:00Z");
        Instant end = start.plusSeconds(1500);
        FocusSessionCompletedEvent event = new FocusSessionCompletedEvent(
                12L, 8L, start, end, 25, 5);
        AtomicBoolean inserted = new AtomicBoolean();
        when(sessionRepository.insertIfAbsent(
                12L, 8L, 25, 5,
                LocalDateTime.ofInstant(start, ZoneOffset.UTC),
                LocalDateTime.ofInstant(end, ZoneOffset.UTC)))
                .thenAnswer(invocation -> inserted.compareAndSet(false, true) ? 1 : 0);

        int concurrentDeliveries = 16;
        ExecutorService executor = Executors.newFixedThreadPool(concurrentDeliveries);
        CountDownLatch ready = new CountDownLatch(concurrentDeliveries);
        CountDownLatch startTogether = new CountDownLatch(1);
        List<Future<Boolean>> results = new ArrayList<>();
        try {
            for (int i = 0; i < concurrentDeliveries; i++) {
                results.add(executor.submit(() -> {
                    ready.countDown();
                    if (!startTogether.await(5, TimeUnit.SECONDS)) {
                        throw new IllegalStateException("Concurrent test did not start");
                    }
                    return service.recordCompleted(event);
                }));
            }
            if (!ready.await(5, TimeUnit.SECONDS)) {
                throw new IllegalStateException("Concurrent workers did not become ready");
            }
            startTogether.countDown();

            int recordedSessions = 0;
            for (Future<Boolean> result : results) {
                if (result.get(5, TimeUnit.SECONDS)) {
                    recordedSessions++;
                }
            }
            org.junit.jupiter.api.Assertions.assertEquals(1, recordedSessions);
        } finally {
            executor.shutdownNow();
        }

        verify(statsRepository).addCompletedFocus(12L, LocalDate.of(2026, 12, 22), 25);
    }

    @Test
    void rejectsMalformedCompletionEvents() {
        assertThrows(IllegalArgumentException.class, () -> service.recordCompleted(
                new FocusSessionCompletedEvent(
                        0L, 8L, Instant.now(), Instant.now(), 25, 5)));
        verify(sessionRepository, never()).insertIfAbsent(
                org.mockito.ArgumentMatchers.any(),
                org.mockito.ArgumentMatchers.any(),
                org.mockito.ArgumentMatchers.anyInt(),
                org.mockito.ArgumentMatchers.anyInt(),
                org.mockito.ArgumentMatchers.any(),
                org.mockito.ArgumentMatchers.any());
    }
}
