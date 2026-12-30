package com.vstudy.room.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "study_rooms")
public class RoomEntity {
    @Id
    private Long id;

    @Column(name = "owner_id", nullable = false)
    private Long ownerId;

    @Column(name = "active", nullable = false)
    private boolean active;

    protected RoomEntity() {
    }

    public Long getOwnerId() {
        return ownerId;
    }

    public String getStatus() {
        return active ? "ACTIVE" : "CLOSED";
    }
}
