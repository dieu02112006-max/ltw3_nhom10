package com.vstudy.room.repository;

import com.vstudy.room.model.RoomMemberEntity;
import com.vstudy.room.model.RoomMemberId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RoomMemberRepository extends JpaRepository<RoomMemberEntity, RoomMemberId> {
    @Query("""
            select count(member) > 0
            from RoomMemberEntity member
            where member.id.roomId = :roomId and member.id.userId = :userId
            """)
    boolean existsMembership(@Param("roomId") Long roomId, @Param("userId") Long userId);
}
