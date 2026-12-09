package com.vstudy.room.space.entity;

import jakarta.persistence.*;
import java.io.Serializable;
import java.util.Objects;

@Entity
@Table(name = "favorite_spaces", uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "space_id"}))
public class FavoriteSpace {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "user_id", nullable = false)
    private Long userId;
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "space_id", nullable = false)
    private Space space;
    protected FavoriteSpace() {}
    public FavoriteSpace(Long userId, Space space) { this.userId = userId; this.space = space; }
    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public Space getSpace() { return space; }
}
