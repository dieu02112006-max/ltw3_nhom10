package com.vstudy.realtime.pomodoro;

import java.security.Principal;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class PomodoroSocketController {
    private final PomodoroService pomodoroService;
    private final SimpMessagingTemplate messagingTemplate;

    public PomodoroSocketController(
            PomodoroService pomodoroService, SimpMessagingTemplate messagingTemplate) {
        this.pomodoroService = pomodoroService;
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/rooms/{roomId}/pomodoro")
    public void update(
            @DestinationVariable Long roomId,
            @Payload PomodoroCommand command,
            Principal principal) {
        PomodoroState state = pomodoroService.execute(
                roomId, Long.valueOf(principal.getName()), command == null ? null : command.action());
        messagingTemplate.convertAndSend("/topic/rooms/" + roomId + "/pomodoro", state);
    }
}
