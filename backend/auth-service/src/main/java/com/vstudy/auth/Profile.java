package com.vstudy.auth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "profiles")
public class Profile {
    @Id @Column(name = "user_id")
    private Long userId;
    @Column(name = "display_name", nullable = false, length = 100)
    private String displayName;
    @Column(name = "avatar_url", length = 500)
    private String avatarUrl;
    @Column(length = 500)
    private String bio;

    protected Profile() {}
    public Profile(Long userId, String displayName) { this.userId = userId; this.displayName = displayName; }
    public Long getUserId() { return userId; }
    public String getDisplayName() { return displayName; }
    public String getAvatarUrl() { return avatarUrl; }
    public String getBio() { return bio; }
    public void update(String displayName, String avatarUrl, String bio) { this.displayName=displayName; this.avatarUrl=avatarUrl; this.bio=bio; }
}
