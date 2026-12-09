package com.vstudy.realtime.security;

import com.vstudy.common.security.JwtUtil;
import io.jsonwebtoken.JwtException;
import java.security.Principal;
import java.util.Map;
import org.springframework.http.HttpHeaders;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.web.util.UriComponentsBuilder;

@Component
public class WebSocketAuthInterceptor implements HandshakeInterceptor {
    public static final String USER_ID_ATTRIBUTE = "authenticatedUserId";
    private final JwtUtil jwtUtil;

    public WebSocketAuthInterceptor(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    public boolean beforeHandshake(
            ServerHttpRequest request,
            ServerHttpResponse response,
            WebSocketHandler wsHandler,
            Map<String, Object> attributes) {
        String token = bearerToken(request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION));
        if (token == null) {
            token = UriComponentsBuilder.fromUri(request.getURI()).build()
                    .getQueryParams().getFirst("access_token");
        }
        if (token == null) {
            return true;
        }
        try {
            attributes.put(USER_ID_ATTRIBUTE, jwtUtil.userId(token));
            return true;
        } catch (JwtException | IllegalArgumentException exception) {
            return false;
        }
    }

    @Override
    public void afterHandshake(
            ServerHttpRequest request,
            ServerHttpResponse response,
            WebSocketHandler wsHandler,
            Exception exception) {
    }

    static String bearerToken(String authorization) {
        return authorization != null && authorization.startsWith("Bearer ")
                ? authorization.substring(7)
                : null;
    }

    public static Principal principal(Object userId) {
        return userId == null ? null : () -> userId.toString();
    }
}
