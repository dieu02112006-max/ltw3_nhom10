package com.vstudy.realtime.config;

import com.vstudy.realtime.security.StompAuthenticationInterceptor;
import com.vstudy.realtime.security.WebSocketAuthInterceptor;
import java.security.Principal;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.support.DefaultHandshakeHandler;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import org.springframework.http.server.ServerHttpRequest;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {
    private final WebSocketAuthInterceptor handshakeInterceptor;
    private final StompAuthenticationInterceptor stompInterceptor;
    private final String allowedOrigins;

    public WebSocketConfig(
            WebSocketAuthInterceptor handshakeInterceptor,
            StompAuthenticationInterceptor stompInterceptor,
            @Value("${app.websocket.allowed-origins}") String allowedOrigins) {
        this.handshakeInterceptor = handshakeInterceptor;
        this.stompInterceptor = stompInterceptor;
        this.allowedOrigins = allowedOrigins;
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic", "/queue");
        registry.setApplicationDestinationPrefixes("/app");
        registry.setUserDestinationPrefix("/user");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns(allowedOrigins.split(","))
                .addInterceptors(handshakeInterceptor)
                .setHandshakeHandler(new AuthenticatedHandshakeHandler());
    }

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(stompInterceptor);
    }

    private static final class AuthenticatedHandshakeHandler extends DefaultHandshakeHandler {
        @Override
        protected Principal determineUser(
                ServerHttpRequest request,
                WebSocketHandler wsHandler,
                Map<String, Object> attributes) {
            return WebSocketAuthInterceptor.principal(
                    attributes.get(WebSocketAuthInterceptor.USER_ID_ATTRIBUTE));
        }
    }
}
