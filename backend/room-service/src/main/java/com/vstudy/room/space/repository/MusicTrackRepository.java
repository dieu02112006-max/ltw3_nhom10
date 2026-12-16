package com.vstudy.room.space.repository;

import com.vstudy.room.space.entity.MusicTrack;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MusicTrackRepository extends JpaRepository<MusicTrack, Long> {
    List<MusicTrack> findByActiveTrueOrderByIdAsc();
}
