package com.vstudy.room.space.controller;

import com.vstudy.common.dto.ApiResponse;
import com.vstudy.room.space.entity.MusicTrack;
import com.vstudy.room.space.repository.MusicTrackRepository;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/music")
public class MusicController {
    private final MusicTrackRepository tracks;

    public MusicController(MusicTrackRepository tracks) {
        this.tracks = tracks;
    }

    @GetMapping
    public ApiResponse<List<MusicTrack>> list() {
        return ApiResponse.ok(tracks.findByActiveTrueOrderByIdAsc());
    }
}
