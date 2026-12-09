package com.vstudy.realtime.api;

import com.vstudy.common.dto.ApiResponse;
import com.vstudy.realtime.room.RoomAccessDeniedException;
import com.vstudy.realtime.room.RoomServiceUnavailableException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class RealtimeExceptionHandler {
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Void>> invalidArgument(IllegalArgumentException exception) {
        return ResponseEntity.badRequest().body(ApiResponse.error(exception.getMessage()));
    }

    @ExceptionHandler(RoomAccessDeniedException.class)
    public ResponseEntity<ApiResponse<Void>> roomAccessDenied(RoomAccessDeniedException exception) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(ApiResponse.error(exception.getMessage()));
    }

    @ExceptionHandler(RoomServiceUnavailableException.class)
    public ResponseEntity<ApiResponse<Void>> roomServiceUnavailable(
            RoomServiceUnavailableException exception) {
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(ApiResponse.error(exception.getMessage()));
    }
}
