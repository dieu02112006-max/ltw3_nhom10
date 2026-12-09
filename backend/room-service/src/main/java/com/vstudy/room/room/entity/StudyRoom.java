package com.vstudy.room.room.entity;

import com.vstudy.room.space.entity.Space;
import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "study_rooms", indexes = {@Index(columnList = "type"), @Index(columnList = "invite_code", unique = true)})
public class StudyRoom {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 100)
    private String name;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 16)
    private RoomType type;
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "space_id")
    private Space space;
    @Column(name = "owner_id", nullable = false)
    private Long ownerId;
    @Column(name = "max_members", nullable = false)
    private int maxMembers;
    @Column(name = "member_count", nullable = false)
    private int memberCount = 1;
    @Column(name = "invite_code", nullable = false, unique = true, length = 12)
    private String inviteCode;
    @Column(nullable = false)
    private boolean active = true;

    protected StudyRoom() {}
    public StudyRoom(String name, RoomType type, Space space, Long ownerId, int maxMembers) {
        this.name = name; this.type = type; this.space = space; this.ownerId = ownerId;
        this.maxMembers = maxMembers; this.inviteCode = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
    }
    public Long getId() { return id; }
    public String getName() { return name; }
    public RoomType getType() { return type; }
    public Space getSpace() { return space; }
    public Long getOwnerId() { return ownerId; }
    public int getMaxMembers() { return maxMembers; }
    public int getMemberCount() { return memberCount; }
    public String getInviteCode() { return inviteCode; }
    public boolean isActive() { return active; }
    public void addMember() { memberCount++; }
}
