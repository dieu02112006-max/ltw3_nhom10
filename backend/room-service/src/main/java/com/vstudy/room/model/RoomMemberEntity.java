package com.vstudy.room.model;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "room_members")
public class RoomMemberEntity {
    @EmbeddedId
    private RoomMemberId id;

    protected RoomMemberEntity() {
    }
}
