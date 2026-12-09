package com.vstudy.room.room.repository;
import com.vstudy.room.room.entity.RoomMember;
import org.springframework.data.jpa.repository.JpaRepository;
public interface RoomMemberRepository extends JpaRepository<RoomMember, Long> {
    boolean existsByRoomIdAndUserId(Long roomId, Long userId);
}
