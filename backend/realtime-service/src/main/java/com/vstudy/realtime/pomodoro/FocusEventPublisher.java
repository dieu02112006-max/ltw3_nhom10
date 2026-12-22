package com.vstudy.realtime.pomodoro;

import com.vstudy.common.event.EventNames;
import com.vstudy.common.event.FocusSessionCompletedEvent;
import java.time.Instant;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;

@Component
public class FocusEventPublisher {
    private final RabbitTemplate rabbitTemplate;

    public FocusEventPublisher(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void publish(PomodoroState state, Instant endedAt) {
        if (state.startedByUserId() == null || state.focusStartedAt() == null) {
            throw new IllegalStateException("Completed focus phase is missing its owner or start time");
        }
        int durationMinutes = Math.max(1, (int) (state.phaseDurationSeconds() / 60));
        FocusSessionCompletedEvent event = new FocusSessionCompletedEvent(
                state.startedByUserId(),
                state.roomId(),
                state.focusStartedAt(),
                endedAt,
                durationMinutes,
                (int) (PomodoroPhase.SHORT_BREAK.durationSeconds() / 60));
        rabbitTemplate.convertAndSend(EventNames.EXCHANGE, EventNames.ROUTING_KEY, event);
    }
}
