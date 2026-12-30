package com.vstudy.room.room.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "room_members", uniqueConstraints = @UniqueConstraint(columnNames = {"room_id", "user_id"}))
public class RoomMember {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "room_id", nullable = false)
    private StudyRoom room;
    @Column(name = "user_id", nullable = false)
    private Long userId;
    @Column(name = "joined_at", nullable = false)
    private Instant joinedAt = Instant.now();
    protected RoomMember() {}
    public RoomMember(StudyRoom room, Long userId) { this.room = room; this.userId = userId; }
    public StudyRoom getRoom() { return room; }
}
