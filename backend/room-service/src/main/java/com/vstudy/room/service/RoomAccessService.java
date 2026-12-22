package com.vstudy.room.service;

import com.vstudy.room.model.RoomEntity;
import com.vstudy.room.repository.RoomMemberRepository;
import com.vstudy.room.repository.RoomRepository;
import org.springframework.stereotype.Service;

@Service
public class RoomAccessService {
    private final RoomRepository roomRepository;
    private final RoomMemberRepository roomMemberRepository;

    public RoomAccessService(
            RoomRepository roomRepository,
            RoomMemberRepository roomMemberRepository) {
        this.roomRepository = roomRepository;
        this.roomMemberRepository = roomMemberRepository;
    }

    public boolean canAccess(Long roomId, Long userId) {
        if (roomId == null || roomId <= 0 || userId == null || userId <= 0) {
            return false;
        }
        RoomEntity room = roomRepository.findById(roomId).orElse(null);
        if (room == null || !"ACTIVE".equals(room.getStatus())) {
            return false;
        }
        return userId.equals(room.getOwnerId())
                || roomMemberRepository.existsMembership(roomId, userId);
    }
}
