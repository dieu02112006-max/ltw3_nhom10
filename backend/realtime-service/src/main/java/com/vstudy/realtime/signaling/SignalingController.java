package com.vstudy.realtime.signaling;

import com.vstudy.realtime.presence.PresenceService;
import java.security.Principal;
import java.time.Instant;
import java.util.Set;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class SignalingController {
    private static final Set<String> ALLOWED_TYPES = Set.of("offer", "answer", "ice");
    private final PresenceService presenceService;
    private final SimpMessagingTemplate messagingTemplate;

    public SignalingController(
            PresenceService presenceService, SimpMessagingTemplate messagingTemplate) {
        this.presenceService = presenceService;
        this.messagingTemplate = messagingTemplate;
    }

    @MessageMapping("/rooms/{roomId}/signal")
    public void relay(
            @DestinationVariable Long roomId,
            @Payload SignalRequest request,
            Principal principal) {
        Long senderId = Long.valueOf(principal.getName());
        if (request == null
                || request.targetUserId() == null
                || request.targetUserId().equals(senderId)
                || request.type() == null
                || !ALLOWED_TYPES.contains(request.type())
                || request.payload() == null) {
            throw new IllegalArgumentException("Invalid WebRTC signaling message");
        }
        if (!presenceService.isPresent(roomId, request.targetUserId())) {
            throw new IllegalArgumentException("Signaling recipient is not present in the room");
        }
        SignalMessage signal = new SignalMessage(
                roomId, senderId, request.type(), request.payload(), Instant.now());
        messagingTemplate.convertAndSendToUser(
                request.targetUserId().toString(), "/queue/signals", signal);
    }
}
