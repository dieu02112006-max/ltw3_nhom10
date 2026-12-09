package com.vstudy.productivity.repository;

import com.vstudy.productivity.entity.PomodoroSettings;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PomodoroSettingsRepository extends JpaRepository<PomodoroSettings,Long>{}
