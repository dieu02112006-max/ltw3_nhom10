package com.vstudy.productivity.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name="study_stats")
@IdClass(StudyStatId.class)
public class StudyStat {
    @Id @Column(name="user_id") private Long userId;
    @Id @Column(name="stat_date") private LocalDate statDate;
    @Column(name="total_focus_minutes",nullable=false) private Integer totalFocusMinutes=0;
    @Column(name="completed_sessions",nullable=false) private Integer completedSessions=0;
    protected StudyStat(){}
    public StudyStat(Long userId,LocalDate statDate){this.userId=userId;this.statDate=statDate;}
    public Long getUserId(){return userId;} public LocalDate getStatDate(){return statDate;} public Integer getTotalFocusMinutes(){return totalFocusMinutes;} public Integer getCompletedSessions(){return completedSessions;}
    public void addSession(int minutes){this.totalFocusMinutes+=minutes;this.completedSessions++;}
}
