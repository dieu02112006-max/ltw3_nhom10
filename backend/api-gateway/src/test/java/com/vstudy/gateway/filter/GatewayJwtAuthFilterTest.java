package com.vstudy.gateway.filter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.vstudy.common.security.JwtUtil;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import reactor.core.publisher.Mono;

class GatewayJwtAuthFilterTest {
    private JwtUtil jwtUtil;
    private GatewayJwtAuthFilter filter;

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil("a-test-secret-long-enough-to-sign-gateway-tokens");
        filter = new GatewayJwtAuthFilter(jwtUtil);
    }

    @Test
    void rejectsProtectedRequestWithoutToken() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/tasks").build());

        filter.filter(exchange, ignored -> Mono.empty()).block();

        assertEquals(401, exchange.getResponse().getStatusCode().value());
    }

    @Test
    void unauthorizedRequestStillGetsCorrelationId() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/tasks").build());
        CorrelationIdFilter correlationIdFilter = new CorrelationIdFilter();

        correlationIdFilter.filter(
                exchange,
                request -> filter.filter(request, ignored -> Mono.empty()))
                .block();

        assertEquals(401, exchange.getResponse().getStatusCode().value());
        assertTrue(exchange.getResponse().getHeaders()
                .containsKey(CorrelationIdFilter.CORRELATION_ID_HEADER));
    }

    @Test
    void rejectsInvalidToken() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/tasks")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer invalid")
                        .build());

        filter.filter(exchange, ignored -> Mono.empty()).block();

        assertEquals(401, exchange.getResponse().getStatusCode().value());
    }

    @Test
    void replacesClientIdentityHeaderWithVerifiedUserId() {
        String token = jwtUtil.create(42L, "USER", 60_000);
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/tasks")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .header(GatewayJwtAuthFilter.USER_ID_HEADER, "999")
                        .build());
        AtomicReference<org.springframework.web.server.ServerWebExchange> forwarded =
                new AtomicReference<>();
        GatewayFilterChain chain = request -> {
            forwarded.set(request);
            return Mono.empty();
        };

        filter.filter(exchange, chain).block();

        assertNotNull(forwarded.get());
        assertEquals(
                "42",
                forwarded.get().getRequest().getHeaders()
                        .getFirst(GatewayJwtAuthFilter.USER_ID_HEADER));
    }

    @Test
    void allowsLoginButRemovesUntrustedIdentityHeader() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.post("/api/auth/login")
                        .header(GatewayJwtAuthFilter.USER_ID_HEADER, "999")
                        .build());
        AtomicReference<org.springframework.web.server.ServerWebExchange> forwarded =
                new AtomicReference<>();

        filter.filter(exchange, request -> {
            forwarded.set(request);
            return Mono.empty();
        }).block();

        assertNotNull(forwarded.get());
        assertNull(forwarded.get().getRequest().getHeaders()
                .getFirst(GatewayJwtAuthFilter.USER_ID_HEADER));
    }

    @Test
    void acceptsJwtQueryParameterOnWebSocketHandshake() {
        String token = jwtUtil.create(42L, "USER", 60_000);
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/ws")
                        .queryParam("access_token", token)
                        .build());
        AtomicReference<org.springframework.web.server.ServerWebExchange> forwarded =
                new AtomicReference<>();

        filter.filter(exchange, request -> {
            forwarded.set(request);
            return Mono.empty();
        }).block();

        assertNotNull(forwarded.get());
        assertEquals(
                "42",
                forwarded.get().getRequest().getHeaders()
                        .getFirst(GatewayJwtAuthFilter.USER_ID_HEADER));
    }
}
