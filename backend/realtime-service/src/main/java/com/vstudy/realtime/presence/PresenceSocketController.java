package com.vstudy.realtime.presence;

import java.security.Principal;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class PresenceSocketController {
    private final PresenceService presenceService;
    private final SimpMessagingTemplate messagingTemplate;

    public PresenceSocketController(
            PresenceService presenceService, SimpMessagingTemplate messagingTemplate) {
        this.presenceService = presenceService;
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/rooms/{roomId}/presence")
    public void join(
            @DestinationVariable Long roomId,
            Principal principal,
            SimpMessageHeaderAccessor headers) {
        PresenceSnapshot snapshot = presenceService.join(
                roomId, Long.valueOf(principal.getName()), headers.getSessionId());
        messagingTemplate.convertAndSend("/topic/rooms/" + roomId + "/presence", snapshot);
    }

    @MessageMapping("/rooms/{roomId}/presence/leave")
    public void leave(
            @DestinationVariable Long roomId,
            Principal principal,
            SimpMessageHeaderAccessor headers) {
        PresenceSnapshot snapshot = presenceService.leave(
                roomId, Long.valueOf(principal.getName()), headers.getSessionId());
        messagingTemplate.convertAndSend("/topic/rooms/" + roomId + "/presence", snapshot);
    }
}
