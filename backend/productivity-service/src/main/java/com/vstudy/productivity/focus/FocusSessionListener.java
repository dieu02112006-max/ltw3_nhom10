package com.vstudy.productivity.focus;

import com.vstudy.common.event.EventNames;
import com.vstudy.common.event.FocusSessionCompletedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class FocusSessionListener {
    private static final Logger LOGGER = LoggerFactory.getLogger(FocusSessionListener.class);

    private final FocusSessionService focusSessionService;

    public FocusSessionListener(FocusSessionService focusSessionService) {
        this.focusSessionService = focusSessionService;
    }

    @RabbitListener(queues = EventNames.QUEUE)
    public void onFocusSessionCompleted(FocusSessionCompletedEvent event) {
        if (!focusSessionService.recordCompleted(event)) {
            LOGGER.info(
                    "Ignoring duplicate completed focus event for user {} at {}",
                    event.userId(),
                    event.startedAt());
        }
    }
}
