package com.vstudy.room.room.controller;

import com.vstudy.common.dto.ApiResponse;
import com.vstudy.common.exception.BusinessException;
import com.vstudy.common.exception.ErrorCode;
import com.vstudy.room.room.entity.RoomType;
import com.vstudy.room.room.entity.StudyRoom;
import com.vstudy.room.room.entity.RoomMember;
import com.vstudy.room.room.repository.StudyRoomMemberRepository;
import com.vstudy.room.room.repository.StudyRoomRepository;
import com.vstudy.room.space.entity.Space;
import com.vstudy.room.space.repository.SpaceRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.stream.Stream;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {
    private final StudyRoomRepository rooms;
    private final SpaceRepository spaces;
    private final StudyRoomMemberRepository members;

    public RoomController(StudyRoomRepository rooms, SpaceRepository spaces, StudyRoomMemberRepository members) {
        this.rooms = rooms; this.spaces = spaces; this.members = members;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public ApiResponse<List<RoomView>> list(@RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Long uid = requireUser(userId);
        return ApiResponse.ok(rooms.findByActiveTrueAndTypeOrderByIdDesc(RoomType.PUBLIC).stream()
                .map(room -> view(room, uid)).toList());
    }

    @GetMapping("/mine")
    @Transactional(readOnly = true)
    public ApiResponse<List<RoomView>> mine(@RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Long uid = requireUser(userId);
        return ApiResponse.ok(Stream.concat(members.findByUserId(uid).stream().map(RoomMember::getRoom),
                        rooms.findByOwnerIdAndActiveTrue(uid).stream())
                .filter(StudyRoom::isActive).distinct().map(room -> view(room, uid)).toList());
    }

    @GetMapping("/admin")
    @Transactional(readOnly = true)
    public ApiResponse<List<RoomView>> admin(@RequestHeader(value = "X-User-Role", required = false) String role) {
        requireAdmin(role);
        return ApiResponse.ok(rooms.findAll().stream().map(room -> view(room, null)).toList());
    }

    @PostMapping("/admin/{id}/close")
    @Transactional
    public ApiResponse<Void> adminClose(@PathVariable Long id, @RequestHeader(value = "X-User-Role", required = false) String role) {
        requireAdmin(role);
        rooms.lockById(id).orElseThrow(this::missing).close();
        return ApiResponse.ok(null);
    }

    @GetMapping("/{id}")
    @Transactional(readOnly = true)
    public ApiResponse<RoomView> get(@PathVariable Long id, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Long uid = requireUser(userId);
        StudyRoom room = rooms.findById(id).orElseThrow(this::missing);
        if (!room.isActive() || (!uid.equals(room.getOwnerId()) && !members.existsByRoomIdAndUserId(id, uid)))
            throw new BusinessException(ErrorCode.FORBIDDEN, "Bạn chưa tham gia phòng này");
        return ApiResponse.ok(view(room, uid));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public ApiResponse<RoomView> create(@Valid @RequestBody CreateRoom request, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Long owner = requireUser(userId);
        StudyRoom room = rooms.save(new StudyRoom(request.name().trim(), request.type(), space(request.spaceId()), owner, request.maxMembers()));
        members.save(new RoomMember(room, owner));
        return ApiResponse.ok(view(room, owner));
    }

    @PostMapping("/join")
    @Transactional
    public ApiResponse<RoomView> join(@Valid @RequestBody JoinRoom request, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Long uid = requireUser(userId);
        StudyRoom room = rooms.lockByCode(request.code().trim()).orElseThrow(this::missing);
        return ApiResponse.ok(joinLocked(room, uid));
    }

    @PostMapping("/{id}/join")
    @Transactional
    public ApiResponse<RoomView> joinPublic(@PathVariable Long id, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Long uid = requireUser(userId);
        StudyRoom room = rooms.lockById(id).orElseThrow(this::missing);
        if (!room.isActive() || room.getType() != RoomType.PUBLIC)
            throw new BusinessException(ErrorCode.FORBIDDEN, "Phòng không mở công khai");
        return ApiResponse.ok(joinLocked(room, uid));
    }

    @PatchMapping("/{id}")
    @Transactional
    public ApiResponse<RoomView> update(@PathVariable Long id, @Valid @RequestBody CreateRoom request,
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Long uid = requireUser(userId);
        StudyRoom room = owned(id, uid);
        if (request.maxMembers() < room.getMemberCount()) throw new BusinessException(ErrorCode.CONFLICT, "Giới hạn nhỏ hơn số thành viên hiện tại");
        room.update(request.name().trim(), request.type(), request.maxMembers(), space(request.spaceId()));
        return ApiResponse.ok(view(room, uid));
    }

    @PostMapping("/{id}/invite")
    @Transactional
    public ApiResponse<RoomView> rotate(@PathVariable Long id, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Long uid = requireUser(userId);
        StudyRoom room = owned(id, uid);
        room.rotateInviteCode();
        return ApiResponse.ok(view(room, uid));
    }

    @PostMapping("/{id}/leave")
    @Transactional
    public ApiResponse<Void> leave(@PathVariable Long id, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Long uid = requireUser(userId);
        StudyRoom room = rooms.lockById(id).orElseThrow(this::missing);
        if (uid.equals(room.getOwnerId())) throw new BusinessException(ErrorCode.CONFLICT, "Chủ phòng có thể đóng phòng");
        if (members.deleteByRoomIdAndUserId(id, uid) > 0) room.removeMember();
        return ApiResponse.ok(null);
    }

    @PostMapping("/{id}/close")
    @Transactional
    public ApiResponse<Void> close(@PathVariable Long id, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        owned(id, requireUser(userId)).close();
        return ApiResponse.ok(null);
    }

    private RoomView joinLocked(StudyRoom room, Long uid) {
        if (!room.isActive()) throw new BusinessException(ErrorCode.CONFLICT, "Phòng đã đóng");
        if (!members.existsByRoomIdAndUserId(room.getId(), uid)) {
            if (room.getMemberCount() >= room.getMaxMembers()) throw new BusinessException(ErrorCode.CONFLICT, "Phòng đã đủ thành viên");
            room.addMember();
            members.save(new RoomMember(room, uid));
        }
        return view(room, uid);
    }

    private RoomView view(StudyRoom room, Long uid) {
        boolean owner = uid != null && uid.equals(room.getOwnerId());
        boolean joined = owner || (uid != null && members.existsByRoomIdAndUserId(room.getId(), uid));
        return new RoomView(room.getId(), room.getName(), room.getType(), room.getSpace(), room.getOwnerId(),
                room.getMaxMembers(), room.getMemberCount(), owner ? room.getInviteCode() : null, room.isActive(), joined);
    }

    private StudyRoom owned(Long id, Long uid) {
        StudyRoom room = rooms.lockById(id).orElseThrow(this::missing);
        if (!uid.equals(room.getOwnerId())) throw new BusinessException(ErrorCode.FORBIDDEN, "Chỉ chủ phòng được thực hiện thao tác này");
        if (!room.isActive()) throw new BusinessException(ErrorCode.CONFLICT, "Phòng đã đóng");
        return room;
    }
    private Space space(Long id) {
        return id == null ? null : spaces.findById(id).orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy không gian học"));
    }
    private BusinessException missing() { return new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy phòng hoặc mã mời"); }
    private void requireAdmin(String role) {
        if (!"ADMIN".equals(role)) throw new BusinessException(ErrorCode.FORBIDDEN, "Cần quyền quản trị");
    }
    private Long requireUser(Long id) {
        if (id == null || id < 1) throw new BusinessException(ErrorCode.UNAUTHORIZED, "Cần đăng nhập");
        return id;
    }

    public record CreateRoom(@NotBlank @Size(max = 100) String name, RoomType type, Long spaceId, @Min(2) @Max(100) int maxMembers) {
        public CreateRoom { if (type == null) type = RoomType.PRIVATE; }
    }
    public record JoinRoom(@NotBlank @Size(max = 12) String code) {}
    public record RoomView(Long id, String name, RoomType type, Space space, Long ownerId, int maxMembers,
                           int memberCount, String inviteCode, boolean active, boolean joined) {}
}
