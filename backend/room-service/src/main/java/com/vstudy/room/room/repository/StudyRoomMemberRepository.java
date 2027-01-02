package com.vstudy.room.room.repository;
import com.vstudy.room.room.entity.RoomMember;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface StudyRoomMemberRepository extends JpaRepository<RoomMember, Long> {
    boolean existsByRoomIdAndUserId(Long roomId, Long userId);
    List<RoomMember> findByUserId(Long userId);
    long deleteByRoomIdAndUserId(Long roomId, Long userId);
}
