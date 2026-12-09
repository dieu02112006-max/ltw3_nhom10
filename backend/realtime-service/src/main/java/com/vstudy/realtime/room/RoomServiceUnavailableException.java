package com.vstudy.realtime.room;

public class RoomServiceUnavailableException extends RuntimeException {
    public RoomServiceUnavailableException(Throwable cause) {
        super("Room service could not verify room membership", cause);
    }
}
