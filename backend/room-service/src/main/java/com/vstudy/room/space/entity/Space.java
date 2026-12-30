package com.vstudy.room.space.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "study_spaces")
public class Space {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 100)
    private String name;
    @Column(nullable = false, length = 50)
    private String category;
    @Column(length = 500)
    private String description;
    @Column(length = 500)
    private String imageUrl;
    @Column(name = "video_url", length = 500)
    private String videoUrl;

    protected Space() {}
    public Space(String name, String category, String description, String imageUrl) {
        this.name = name; this.category = category; this.description = description; this.imageUrl = imageUrl;
    }
    public Space(String name, String category, String description, String imageUrl, String videoUrl) {
        this(name, category, description, imageUrl);
        this.videoUrl = videoUrl;
    }
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getCategory() { return category; }
    public String getDescription() { return description; }
    public String getImageUrl() { return imageUrl; }
    public String getVideoUrl() { return videoUrl; }
}
