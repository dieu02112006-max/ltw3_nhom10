package com.vstudy.room.room.repository;
import com.vstudy.room.room.entity.StudyRoom;
import com.vstudy.room.room.entity.RoomType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface StudyRoomRepository extends JpaRepository<StudyRoom, Long> {
    List<StudyRoom> findByActiveTrueOrderByIdDesc();
    List<StudyRoom> findByActiveTrueAndTypeOrderByIdDesc(RoomType type);
    Optional<StudyRoom> findByInviteCodeIgnoreCaseAndActiveTrue(String inviteCode);
}
