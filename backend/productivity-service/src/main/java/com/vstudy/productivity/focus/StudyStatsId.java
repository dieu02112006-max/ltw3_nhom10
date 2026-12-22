package com.vstudy.productivity.focus;

import java.io.Serializable;
import java.time.LocalDate;
import java.util.Objects;

public class StudyStatsId implements Serializable {
    private Long userId;
    private LocalDate statDate;

    public StudyStatsId() {
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) {
            return true;
        }
        if (!(other instanceof StudyStatsId that)) {
            return false;
        }
        return Objects.equals(userId, that.userId) && Objects.equals(statDate, that.statDate);
    }

    @Override
    public int hashCode() {
        return Objects.hash(userId, statDate);
    }
}
