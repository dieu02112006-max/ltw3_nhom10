package com.vstudy.realtime.room;

import com.vstudy.common.dto.RoomAccessResponse;
import feign.FeignException;
import org.springframework.stereotype.Service;

@Service
public class RoomAccessService {
    private final RoomClient roomClient;

    public RoomAccessService(RoomClient roomClient) {
        this.roomClient = roomClient;
    }

    public void requireAccess(Long roomId, Long userId) {
        if (roomId == null || roomId <= 0 || userId == null || userId <= 0) {
            throw new IllegalArgumentException("roomId and userId must be positive");
        }
        try {
            RoomAccessResponse response = roomClient.checkAccess(roomId, userId);
            if (response == null || !response.allowed()) {
                throw new RoomAccessDeniedException();
            }
        } catch (FeignException.NotFound | FeignException.Forbidden exception) {
            throw new RoomAccessDeniedException();
        } catch (FeignException exception) {
            throw new RoomServiceUnavailableException(exception);
        }
    }
}
