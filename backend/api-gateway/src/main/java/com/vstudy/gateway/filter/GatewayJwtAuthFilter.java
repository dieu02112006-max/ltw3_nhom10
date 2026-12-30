package com.vstudy.gateway.filter;

import com.vstudy.common.security.JwtUtil;
import io.jsonwebtoken.JwtException;
import java.nio.charset.StandardCharsets;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Component
public class GatewayJwtAuthFilter implements GlobalFilter, Ordered {
    public static final String USER_ID_HEADER = "X-User-Id";
    private static final String AUTH_REGISTER = "/api/auth/register";
    private static final String AUTH_LOGIN = "/api/auth/login";
    private static final String WEBSOCKET_PATH = "/ws";
    private static final byte[] UNAUTHORIZED_BODY =
            "{\"error\":\"unauthorized\",\"message\":\"Bearer token is missing or invalid\"}"
                    .getBytes(StandardCharsets.UTF_8);

    private final JwtUtil jwtUtil;

    public GatewayJwtAuthFilter(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getPath().value();
        if (exchange.getRequest().getMethod() != null
                && "OPTIONS".equals(exchange.getRequest().getMethod().name())) {
            return chain.filter(withUserIdRemoved(exchange));
        }

        if (org.springframework.http.HttpMethod.GET.equals(exchange.getRequest().getMethod())
                && ("/api/spaces".equals(path) || "/api/spaces/categories".equals(path) || "/api/music".equals(path))) {
            return chain.filter(withUserIdRemoved(exchange));
        }

        if (!isProtected(path)) {
            return chain.filter(withUserIdRemoved(exchange));
        }

        String token = extractToken(exchange, isWebSocketPath(path));
        if (token == null) {
            return unauthorized(exchange);
        }

        final Long userId;
        try {
            userId = jwtUtil.userId(token);
            if (userId <= 0) {
                return unauthorized(exchange);
            }
        } catch (JwtException | IllegalArgumentException exception) {
            return unauthorized(exchange);
        }

        ServerHttpRequest request = exchange.getRequest()
                .mutate()
                .headers(headers -> headers.set(USER_ID_HEADER, userId.toString()))
                .build();
        return chain.filter(exchange.mutate().request(request).build());
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 1;
    }

    private static boolean isProtected(String path) {
        if (!path.startsWith("/api/") && !isWebSocketPath(path)) {
            return false;
        }
        return !AUTH_REGISTER.equals(path) && !AUTH_LOGIN.equals(path);
    }

    private static boolean isWebSocketPath(String path) {
        return WEBSOCKET_PATH.equals(path) || path.startsWith(WEBSOCKET_PATH + "/");
    }

    private static String extractToken(ServerWebExchange exchange, boolean allowQueryToken) {
        String authorization = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authorization != null) {
            if (!authorization.startsWith("Bearer ")) {
                return null;
            }
            String bearer = authorization.substring(7).trim();
            return bearer.isEmpty() ? null : bearer;
        }
        if (allowQueryToken) {
            String queryToken = exchange.getRequest().getQueryParams().getFirst("access_token");
            return queryToken == null || queryToken.isBlank() ? null : queryToken;
        }
        return null;
    }

    private static ServerWebExchange withUserIdRemoved(ServerWebExchange exchange) {
        ServerHttpRequest request = exchange.getRequest()
                .mutate()
                .headers(headers -> headers.remove(USER_ID_HEADER))
                .build();
        return exchange.mutate().request(request).build();
    }

    private static Mono<Void> unauthorized(ServerWebExchange exchange) {
        exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
        exchange.getResponse().getHeaders().setContentType(MediaType.APPLICATION_JSON);
        exchange.getResponse().getHeaders().setContentLength(UNAUTHORIZED_BODY.length);
        return exchange.getResponse().writeWith(Mono.just(
                exchange.getResponse().bufferFactory().wrap(UNAUTHORIZED_BODY)));
    }
}
