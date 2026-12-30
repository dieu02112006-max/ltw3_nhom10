package com.vstudy.room.repository;

import com.vstudy.room.model.RoomMemberEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RoomMemberRepository extends JpaRepository<RoomMemberEntity, Long> {
    @Query("""
            select count(member) > 0
            from RoomMemberEntity member
            where member.roomId = :roomId and member.userId = :userId
            """)
    boolean existsMembership(@Param("roomId") Long roomId, @Param("userId") Long userId);
}
