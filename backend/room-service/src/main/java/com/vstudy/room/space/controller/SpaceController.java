package com.vstudy.room.space.controller;

import com.vstudy.common.dto.ApiResponse;
import com.vstudy.common.exception.BusinessException;
import com.vstudy.common.exception.ErrorCode;
import com.vstudy.room.space.entity.FavoriteSpace;
import com.vstudy.room.space.entity.Space;
import com.vstudy.room.space.repository.FavoriteSpaceRepository;
import com.vstudy.room.space.repository.SpaceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api")
public class SpaceController {
    private final SpaceRepository spaces;
    private final FavoriteSpaceRepository favorites;
    public SpaceController(SpaceRepository spaces, FavoriteSpaceRepository favorites) { this.spaces = spaces; this.favorites = favorites; }

    @GetMapping("/spaces")
    public ApiResponse<List<Space>> listSpaces(@RequestParam(required = false) String category) {
        return ApiResponse.ok(category == null || category.isBlank() ? spaces.findAllByOrderByCategoryAscNameAsc() : spaces.findByCategoryIgnoreCaseOrderByNameAsc(category.trim()));
    }

    @GetMapping("/spaces/categories")
    public ApiResponse<List<String>> categories() {
        return ApiResponse.ok(spaces.findAllByOrderByCategoryAscNameAsc().stream().map(Space::getCategory).distinct().toList());
    }

    @GetMapping("/spaces/favorites")
    public ApiResponse<List<Space>> favorites(@RequestHeader(value = "X-User-Id", required = false) Long userId) {
        return ApiResponse.ok(favorites.findByUserIdOrderByIdDesc(requireUser(userId)).stream().map(FavoriteSpace::getSpace).toList());
    }

    @PostMapping("/spaces/{spaceId}/favorite")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Space> addFavorite(@PathVariable Long spaceId, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        Long uid = requireUser(userId);
        Space space = spaces.findById(spaceId).orElseThrow(() -> new BusinessException(ErrorCode.NOT_FOUND, "Không tìm thấy không gian học"));
        if (favorites.findByUserIdAndSpaceId(uid, spaceId).isEmpty()) favorites.save(new FavoriteSpace(uid, space));
        return ApiResponse.ok(space);
    }

    @DeleteMapping("/spaces/{spaceId}/favorite")
    public ApiResponse<Void> removeFavorite(@PathVariable Long spaceId, @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        favorites.findByUserIdAndSpaceId(requireUser(userId), spaceId).ifPresent(favorites::delete);
        return ApiResponse.ok(null);
    }

    private Long requireUser(Long userId) {
        if (userId == null || userId < 1) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Cần đăng nhập để dùng không gian yêu thích");
        return userId;
    }
}
