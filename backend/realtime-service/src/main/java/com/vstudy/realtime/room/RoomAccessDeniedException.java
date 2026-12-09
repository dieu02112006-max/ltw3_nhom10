package com.vstudy.realtime.room;

public class RoomAccessDeniedException extends RuntimeException {
    public RoomAccessDeniedException() {
        super("Room does not exist or user is not allowed to join");
    }
}
