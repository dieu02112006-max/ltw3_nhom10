package com.vstudy.gateway.filter;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.Test;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

class CorrelationIdFilterTest {
    @Test
    void createsAndPropagatesFreshCorrelationId() {
        MockServerWebExchange exchange = MockServerWebExchange.from(
                MockServerHttpRequest.get("/api/tasks")
                        .header(CorrelationIdFilter.CORRELATION_ID_HEADER, "untrusted")
                        .build());
        AtomicReference<ServerWebExchange> forwarded = new AtomicReference<>();
        CorrelationIdFilter filter = new CorrelationIdFilter();

        filter.filter(exchange, request -> {
            forwarded.set(request);
            return Mono.empty();
        }).block();

        assertNotNull(forwarded.get());
        String requestId = forwarded.get().getRequest().getHeaders()
                .getFirst(CorrelationIdFilter.CORRELATION_ID_HEADER);
        assertNotNull(requestId);
        assertNotEquals("untrusted", requestId);
        assertEquals(
                requestId,
                exchange.getResponse().getHeaders()
                        .getFirst(CorrelationIdFilter.CORRELATION_ID_HEADER));
    }
}
