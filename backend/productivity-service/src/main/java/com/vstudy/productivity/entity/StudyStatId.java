package com.vstudy.productivity.entity;

import java.io.Serializable;
import java.time.LocalDate;
import java.util.Objects;

public class StudyStatId implements Serializable {
    private Long userId;
    private LocalDate statDate;
    public StudyStatId(){}
    public StudyStatId(Long userId,LocalDate statDate){this.userId=userId;this.statDate=statDate;}
    @Override public boolean equals(Object value){if(this==value)return true;if(!(value instanceof StudyStatId that))return false;return Objects.equals(userId,that.userId)&&Objects.equals(statDate,that.statDate);}
    @Override public int hashCode(){return Objects.hash(userId,statDate);}
}
