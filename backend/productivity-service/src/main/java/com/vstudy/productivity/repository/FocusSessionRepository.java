package com.vstudy.productivity.repository;

import com.vstudy.productivity.entity.FocusSession;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FocusSessionRepository extends JpaRepository<FocusSession,Long>{
    Optional<FocusSession> findByIdAndUserId(Long id,Long userId);
    List<FocusSession> findAllByUserIdAndCompletedTrueAndStartedAtGreaterThanEqualAndStartedAtLessThanOrderByStartedAt(Long userId,LocalDateTime from,LocalDateTime to);
}
