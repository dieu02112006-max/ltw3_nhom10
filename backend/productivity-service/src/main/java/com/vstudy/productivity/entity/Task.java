package com.vstudy.productivity.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "tasks")
public class Task {
    public enum Status { TODO, DONE }
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "user_id", nullable = false) private Long userId;
    @Column(nullable = false, length = 200) private String title;
    @Column(columnDefinition = "text") private String description;
    @Column(name = "due_date") private LocalDateTime dueDate;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 10) private Status status = Status.TODO;
    @Column(name = "created_at", insertable = false, updatable = false) private LocalDateTime createdAt;
    @Column(name = "updated_at", insertable = false, updatable = false) private LocalDateTime updatedAt;
    protected Task() {}
    public Task(Long userId, String title, String description, LocalDateTime dueDate) { this.userId=userId; this.title=title; this.description=description; this.dueDate=dueDate; }
    public Long getId(){return id;} public Long getUserId(){return userId;} public String getTitle(){return title;} public String getDescription(){return description;} public LocalDateTime getDueDate(){return dueDate;} public Status getStatus(){return status;} public LocalDateTime getCreatedAt(){return createdAt;} public LocalDateTime getUpdatedAt(){return updatedAt;}
    public void update(String title,String description,LocalDateTime dueDate,Status status){this.title=title;this.description=description;this.dueDate=dueDate;this.status=status;}
    public void setStatus(Status status){this.status=status;}
}
