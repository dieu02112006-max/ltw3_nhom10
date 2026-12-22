package com.vstudy.room.service;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.vstudy.room.model.RoomEntity;
import com.vstudy.room.repository.RoomMemberRepository;
import com.vstudy.room.repository.RoomRepository;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class RoomAccessServiceTest {
    private RoomRepository roomRepository;
    private RoomMemberRepository roomMemberRepository;
    private RoomAccessService service;

    @BeforeEach
    void setUp() {
        roomRepository = mock(RoomRepository.class);
        roomMemberRepository = mock(RoomMemberRepository.class);
        service = new RoomAccessService(roomRepository, roomMemberRepository);
    }

    @Test
    void allowsRoomOwnerAndRecordedMembersOnlyForActiveRooms() {
        RoomEntity room = mock(RoomEntity.class);
        when(room.getOwnerId()).thenReturn(4L);
        when(room.getStatus()).thenReturn("ACTIVE");
        when(roomRepository.findById(7L)).thenReturn(Optional.of(room));
        when(roomMemberRepository.existsMembership(7L, 3L)).thenReturn(true);

        assertTrue(service.canAccess(7L, 4L));
        assertTrue(service.canAccess(7L, 3L));
        assertFalse(service.canAccess(7L, 9L));
    }

    @Test
    void rejectsMissingOrClosedRoomsWithoutCheckingMembership() {
        RoomEntity closedRoom = mock(RoomEntity.class);
        when(closedRoom.getStatus()).thenReturn("CLOSED");
        when(roomRepository.findById(8L)).thenReturn(Optional.of(closedRoom));

        assertFalse(service.canAccess(8L, 2L));
        assertFalse(service.canAccess(9L, 2L));
        assertFalse(service.canAccess(8L, 0L));
        verify(roomMemberRepository, never()).existsMembership(8L, 2L);
    }
}
