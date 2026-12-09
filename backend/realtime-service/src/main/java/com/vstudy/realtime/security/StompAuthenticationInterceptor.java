package com.vstudy.realtime.security;

import com.vstudy.common.security.JwtUtil;
import com.vstudy.realtime.room.RoomAccessService;
import io.jsonwebtoken.JwtException;
import java.security.Principal;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.http.HttpHeaders;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.stereotype.Component;

@Component
public class StompAuthenticationInterceptor implements ChannelInterceptor {
    private static final Pattern ROOM_DESTINATION =
            Pattern.compile("^/(?:app|topic)/rooms/(\\d+)(?:/.*)?$");

    private final JwtUtil jwtUtil;
    private final RoomAccessService roomAccessService;

    public StompAuthenticationInterceptor(JwtUtil jwtUtil, RoomAccessService roomAccessService) {
        this.jwtUtil = jwtUtil;
        this.roomAccessService = roomAccessService;
    }

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor =
                MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
        if (accessor == null) {
            return message;
        }
        if (StompCommand.CONNECT.equals(accessor.getCommand())) {
            authenticate(accessor);
        } else if (StompCommand.SEND.equals(accessor.getCommand())
                || StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {
            requireRoomAccess(accessor);
        }
        return message;
    }

    private void authenticate(StompHeaderAccessor accessor) {
        Principal principal = accessor.getUser();
        if (principal != null) {
            return;
        }
        String authorization = accessor.getFirstNativeHeader(HttpHeaders.AUTHORIZATION);
        String token = WebSocketAuthInterceptor.bearerToken(authorization);
        if (token == null) {
            throw new StompAuthorizationException("JWT is required to connect");
        }
        try {
            Long userId = jwtUtil.userId(token);
            accessor.setUser(() -> userId.toString());
        } catch (JwtException | IllegalArgumentException exception) {
            throw new StompAuthorizationException("JWT is invalid", exception);
        }
    }

    private void requireRoomAccess(StompHeaderAccessor accessor) {
        String destination = accessor.getDestination();
        if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())
                && "/user/queue/signals".equals(destination)
                && accessor.getUser() != null) {
            return;
        }
        Matcher matcher = destination == null ? null : ROOM_DESTINATION.matcher(destination);
        if (matcher == null || !matcher.matches()) {
            throw new StompAuthorizationException("Unsupported or invalid room destination");
        }
        Principal principal = accessor.getUser();
        if (principal == null) {
            throw new StompAuthorizationException("JWT is required");
        }
        try {
            roomAccessService.requireAccess(
                    Long.valueOf(matcher.group(1)), Long.valueOf(principal.getName()));
        } catch (com.vstudy.realtime.room.RoomAccessDeniedException exception) {
            throw new StompAuthorizationException("Room access denied", exception);
        }
    }
}
