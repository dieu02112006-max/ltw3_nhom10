package com.vstudy.productivity.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "pomodoro_sessions")
public class FocusSession {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "user_id", nullable = false) private Long userId;
    @Column(name = "room_id") private Long roomId;
    @Column(name = "focus_minutes", nullable = false) private Integer focusMinutes;
    @Column(name = "break_minutes", nullable = false) private Integer breakMinutes;
    @Column(name = "started_at", nullable = false) private LocalDateTime startedAt;
    @Column(name = "ended_at") private LocalDateTime endedAt;
    @Column(nullable = false) private boolean completed;
    protected FocusSession() {}
    public FocusSession(Long userId,Long roomId,Integer focusMinutes,Integer breakMinutes){this.userId=userId;this.roomId=roomId;this.focusMinutes=focusMinutes;this.breakMinutes=breakMinutes;this.startedAt=LocalDateTime.now();this.completed=false;}
    public Long getId(){return id;} public Long getUserId(){return userId;} public Long getRoomId(){return roomId;} public Integer getFocusMinutes(){return focusMinutes;} public Integer getBreakMinutes(){return breakMinutes;} public LocalDateTime getStartedAt(){return startedAt;} public LocalDateTime getEndedAt(){return endedAt;} public boolean isCompleted(){return completed;}
    public void complete(){if(!completed){completed=true;endedAt=LocalDateTime.now();}}
}
