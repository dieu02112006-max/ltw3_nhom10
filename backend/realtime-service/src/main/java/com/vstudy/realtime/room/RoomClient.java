package com.vstudy.realtime.room;

import com.vstudy.common.dto.RoomAccessResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "room-service", url = "${room-service.url:}")
public interface RoomClient {
    @GetMapping("/internal/rooms/{roomId}/access")
    RoomAccessResponse checkAccess(
            @PathVariable("roomId") Long roomId,
            @RequestParam("userId") Long userId);
}
