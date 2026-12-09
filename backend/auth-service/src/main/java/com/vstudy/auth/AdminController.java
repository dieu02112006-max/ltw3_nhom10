package com.vstudy.auth;

import com.vstudy.common.dto.ApiResponse;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/users")
public class AdminController {
    private final AuthIdentity identity;private final UserRepository users;private final TokenService tokens;
    public AdminController(AuthIdentity identity,UserRepository users,TokenService tokens){this.identity=identity;this.users=users;this.tokens=tokens;}
    @GetMapping public ApiResponse<List<AdminUserView>> list(@RequestHeader(value="Authorization",required=false) String auth){identity.requireAdmin(auth);return ApiResponse.ok(users.findAll().stream().map(u->new AdminUserView(u.getId(),u.getEmail(),u.getRole(),u.getStatus(),u.getCreatedAt())).toList());}
    @PatchMapping("/{id}/status") @Transactional public ResponseEntity<ApiResponse<?>> setStatus(@RequestHeader(value="Authorization",required=false) String auth,@PathVariable("id") Long id,@RequestBody StatusRequest request){identity.requireAdmin(auth);if(!"ACTIVE".equals(request.status())&& !"LOCKED".equals(request.status()))return ResponseEntity.badRequest().body(ApiResponse.error("Trạng thái chỉ nhận ACTIVE hoặc LOCKED."));UserAccount user=users.findById(id).orElse(null);if(user==null)return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Không tìm thấy tài khoản."));user.setStatus(request.status());users.save(user);if("LOCKED".equals(request.status()))tokens.revokeAll(id);return ResponseEntity.ok(ApiResponse.ok(new AdminUserView(user.getId(),user.getEmail(),user.getRole(),user.getStatus(),user.getCreatedAt())));}
    public record StatusRequest(String status){}
    public record AdminUserView(Long id,String email,String role,String status,java.time.LocalDateTime createdAt){}
}
