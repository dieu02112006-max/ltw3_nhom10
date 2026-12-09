package com.vstudy.productivity.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "pomodoro_settings")
public class PomodoroSettings {
    @Id @Column(name="user_id") private Long userId;
    @Column(name="focus_minutes",nullable=false) private Integer focusMinutes=25;
    @Column(name="break_minutes",nullable=false) private Integer breakMinutes=5;
    protected PomodoroSettings(){}
    public PomodoroSettings(Long userId,Integer focusMinutes,Integer breakMinutes){this.userId=userId;this.focusMinutes=focusMinutes;this.breakMinutes=breakMinutes;}
    public Long getUserId(){return userId;} public Integer getFocusMinutes(){return focusMinutes;} public Integer getBreakMinutes(){return breakMinutes;}
}
