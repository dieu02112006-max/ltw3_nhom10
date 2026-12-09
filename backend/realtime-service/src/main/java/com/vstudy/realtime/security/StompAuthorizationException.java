package com.vstudy.realtime.security;

public class StompAuthorizationException extends RuntimeException {
    public StompAuthorizationException(String message) {
        super(message);
    }

    public StompAuthorizationException(String message, Throwable cause) {
        super(message, cause);
    }
}
