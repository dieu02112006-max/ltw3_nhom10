package com.vstudy.gateway.config;

import static org.junit.jupiter.api.Assertions.assertEquals;

import com.vstudy.gateway.filter.GatewayJwtAuthFilter;
import java.net.InetSocketAddress;
import org.junit.jupiter.api.Test;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;

class RateLimiterConfigurationTest {
    private final RateLimiterConfiguration configuration = new RateLimiterConfiguration();

    @Test
    void rateLimitsAuthenticatedRequestsByUser() {
        var exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/tasks")
                        .header(GatewayJwtAuthFilter.USER_ID_HEADER, "42")
                        .remoteAddress(new InetSocketAddress("127.0.0.1", 54321))
                        .build());

        assertEquals("user:42", configuration.gatewayKeyResolver().resolve(exchange).block());
    }

    @Test
    void rateLimitsAnonymousRequestsByIp() {
        var exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/auth/login")
                        .remoteAddress(new InetSocketAddress("127.0.0.1", 54321))
                        .build());

        assertEquals("ip:127.0.0.1", configuration.gatewayKeyResolver().resolve(exchange).block());
    }
}
