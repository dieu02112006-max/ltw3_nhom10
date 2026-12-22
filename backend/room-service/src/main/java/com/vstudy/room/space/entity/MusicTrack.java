package com.vstudy.room.space.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "music_tracks")
public class MusicTrack {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String title;

    @Column(nullable = false, name = "audio_url", length = 500, unique = true)
    private String audioUrl;

    @Column(nullable = false, length = 40)
    private String category;

    @Column(length = 500)
    private String description;

    @Column(name = "duration_seconds", nullable = false)
    private int durationSeconds;

    @Column(name = "file_size_bytes", nullable = false)
    private long fileSizeBytes;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    protected MusicTrack() {}

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getAudioUrl() { return audioUrl; }
    public String getCategory() { return category; }
    public String getDescription() { return description; }
    public int getDurationSeconds() { return durationSeconds; }
    public long getFileSizeBytes() { return fileSizeBytes; }
    public boolean isActive() { return active; }
}
