package com.vstudy.productivity.repository;

import com.vstudy.productivity.entity.StudyStat;
import com.vstudy.productivity.entity.StudyStatId;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StudyStatRepository extends JpaRepository<StudyStat,StudyStatId>{
    List<StudyStat> findAllByUserIdAndStatDateBetweenOrderByStatDate(Long userId,LocalDate from,LocalDate to);
}
