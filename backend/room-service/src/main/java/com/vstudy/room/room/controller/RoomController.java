package com.vstudy.room.room.controller;

import com.vstudy.common.dto.ApiResponse;
import com.vstudy.common.exception.BusinessException;
import com.vstudy.common.exception.ErrorCode;
import com.vstudy.room.room.entity.RoomType;
import com.vstudy.room.room.entity.StudyRoom;
import com.vstudy.room.room.entity.RoomMember;
import com.vstudy.room.room.repository.RoomMemberRepository;
import com.vstudy.room.room.repository.StudyRoomRepository;
import com.vstudy.room.space.entity.Space;
import com.vstudy.room.space.repository.SpaceRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {
    private final StudyRoomRepository rooms;
    private final SpaceRepository spaces;
    private final RoomMemberRepository members;
    public RoomController(StudyRoomRepository rooms, SpaceRepository spaces, RoomMemberRepository members) { this.rooms = rooms; this.spaces = spaces; this.members = members; }

    @GetMapping
    public ApiResponse<List<StudyRoom>> list(@RequestParam(required = false) RoomType type) {
        return ApiResponse.ok(type == null ? rooms.findByActiveTrueOrderByIdDesc() : rooms.findByActiveTrueAndTypeOrderByIdDesc(type));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public ApiResponse<StudyRoom> create(@Valid @RequestBody CreateRoom request, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Long owner = requireUser(userId);
        Space space = request.spaceId() == null ? null : spaces.findById(request.spaceId()).orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy không gian học"));
        StudyRoom room = rooms.save(new StudyRoom(request.name().trim(), request.type(), space, owner, request.maxMembers()));
        members.save(new RoomMember(room, owner));
        return ApiResponse.ok(room);
    }

    @PostMapping("/join")
    @Transactional
    public ApiResponse<StudyRoom> join(@Valid @RequestBody JoinRoom request, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Long uid = requireUser(userId);
        StudyRoom room = rooms.findByInviteCodeIgnoreCaseAndActiveTrue(request.code().trim()).orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Mã phòng không hợp lệ hoặc phòng đã đóng"));
        if (members.existsByRoomIdAndUserId(room.getId(), uid)) return ApiResponse.ok(room);
        if (room.getMemberCount() >= room.getMaxMembers()) throw new BusinessException(ErrorCode.CONFLICT, "Phòng đã đủ số thành viên");
        room.addMember();
        members.save(new RoomMember(room, uid));
        return ApiResponse.ok(rooms.save(room));
    }

    private Long requireUser(Long userId) {
        if (userId == null || userId < 1) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cần đăng nhập để thực hiện thao tác này");
        return userId;
    }

    public record CreateRoom(@NotBlank String name, RoomType type, Long spaceId, @Min(2) @Max(100) int maxMembers) {
        public CreateRoom { if (type == null) type = RoomType.PRIVATE; }
    }
    public record JoinRoom(@NotBlank String code) {}
}
