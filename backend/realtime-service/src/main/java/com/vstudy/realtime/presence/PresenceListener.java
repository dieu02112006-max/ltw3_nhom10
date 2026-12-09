package com.vstudy.realtime.presence;

import java.security.Principal;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

@Component
public class PresenceListener {
    private final PresenceService presenceService;
    private final SimpMessagingTemplate messagingTemplate;

    public PresenceListener(
            PresenceService presenceService, SimpMessagingTemplate messagingTemplate) {
        this.presenceService = presenceService;
        this.messagingTemplate = messagingTemplate;
    }

    @EventListener
    public void onDisconnect(SessionDisconnectEvent event) {
        Principal principal = event.getUser();
        if (principal == null) {
            return;
        }
        String sessionId = event.getSessionId();
        java.util.Set<String> roomIds =
                presenceServiceRoomsForDisconnect(sessionId);
        presenceService.disconnect(sessionId, Long.valueOf(principal.getName()));
        for (String roomId : roomIds) {
            messagingTemplate.convertAndSend(
                    "/topic/rooms/" + roomId + "/presence",
                    presenceService.snapshot(Long.valueOf(roomId)));
        }
    }

    private java.util.Set<String> presenceServiceRoomsForDisconnect(String sessionId) {
        return presenceService.roomsForSession(sessionId);
    }
}
