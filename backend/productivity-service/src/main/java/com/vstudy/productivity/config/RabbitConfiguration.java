package com.vstudy.productivity.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vstudy.common.event.EventNames;
import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.core.TopicExchange;
import org.springframework.amqp.support.converter.Jackson2JsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitConfiguration {
    @Bean
    TopicExchange focusExchange() {
        return new TopicExchange(EventNames.EXCHANGE, true, false);
    }

    @Bean
    Queue focusCompletedQueue() {
        return new Queue(EventNames.QUEUE, true);
    }

    @Bean
    Binding focusCompletedBinding(Queue focusCompletedQueue, TopicExchange focusExchange) {
        return BindingBuilder.bind(focusCompletedQueue)
                .to(focusExchange)
                .with(EventNames.ROUTING_KEY);
    }

    @Bean
    Jackson2JsonMessageConverter rabbitMessageConverter(ObjectMapper objectMapper) {
        return new Jackson2JsonMessageConverter(objectMapper);
    }
}
