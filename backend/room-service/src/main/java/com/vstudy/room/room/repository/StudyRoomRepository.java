package com.vstudy.room.room.repository;
import com.vstudy.room.room.entity.StudyRoom;
import com.vstudy.room.room.entity.RoomType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
public interface StudyRoomRepository extends JpaRepository<StudyRoom, Long> {
    List<StudyRoom> findByActiveTrueOrderByIdDesc();
    List<StudyRoom> findByActiveTrueAndTypeOrderByIdDesc(RoomType type);
    List<StudyRoom> findByOwnerIdAndActiveTrue(Long ownerId);
    Optional<StudyRoom> findByInviteCodeIgnoreCaseAndActiveTrue(String inviteCode);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from StudyRoom r where r.id = :id")
    Optional<StudyRoom> lockById(@Param("id") Long id);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from StudyRoom r where upper(r.inviteCode) = upper(:code) and r.active = true")
    Optional<StudyRoom> lockByCode(@Param("code") String code);
}
