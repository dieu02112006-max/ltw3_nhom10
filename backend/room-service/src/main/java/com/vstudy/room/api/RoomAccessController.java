package com.vstudy.room.api;

import com.vstudy.common.dto.RoomAccessResponse;
import com.vstudy.room.service.RoomAccessService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/internal/rooms")
public class RoomAccessController {
    private final RoomAccessService roomAccessService;

    public RoomAccessController(RoomAccessService roomAccessService) {
        this.roomAccessService = roomAccessService;
    }

    @GetMapping("/{roomId}/access")
    public RoomAccessResponse checkAccess(
            @PathVariable Long roomId,
            @RequestParam Long userId) {
        return new RoomAccessResponse(roomAccessService.canAccess(roomId, userId));
    }
}
