package com.vstudy.auth;

import com.vstudy.common.dto.ApiResponse;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserRepository users;private final ProfileRepository profiles;private final TokenService tokens;
    public AuthController(UserRepository users,ProfileRepository profiles,TokenService tokens){this.users=users;this.profiles=profiles;this.tokens=tokens;}

    @PostMapping("/register") @Transactional
    public ResponseEntity<ApiResponse<?>> register(@RequestBody RegisterRequest request){
        String email=request.email()==null?"":request.email().trim().toLowerCase();String displayName=request.displayName()==null?"":request.displayName().trim();
        if(email.isBlank()||!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")||email.length()>190)return error(HttpStatus.BAD_REQUEST,"Email không hợp lệ.");
        if(request.password()==null||request.password().length()<8)return error(HttpStatus.BAD_REQUEST,"Mật khẩu cần có ít nhất 8 ký tự.");
        if(displayName.isBlank()||displayName.length()>100)return error(HttpStatus.BAD_REQUEST,"Tên hiển thị không được để trống.");
        if(users.existsByEmailIgnoreCase(email))return error(HttpStatus.CONFLICT,"Email này đã được đăng ký.");
        UserAccount user=users.saveAndFlush(new UserAccount(email,new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode(request.password())));
        profiles.save(new Profile(user.getId(),displayName));return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(tokens.issue(user,displayName)));
    }
    @PostMapping("/login") public ResponseEntity<ApiResponse<?>> login(@RequestBody LoginRequest request){
        String email=request.email()==null?"":request.email().trim();UserAccount user=users.findByEmailIgnoreCase(email).orElse(null);
        if(user==null||request.password()==null||!new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().matches(request.password(),user.getPasswordHash()))return error(HttpStatus.UNAUTHORIZED,"Email hoặc mật khẩu chưa đúng.");
        if(!"ACTIVE".equalsIgnoreCase(user.getStatus()))return error(HttpStatus.FORBIDDEN,"Tài khoản hiện không thể đăng nhập.");
        String displayName=profiles.findById(user.getId()).map(Profile::getDisplayName).orElse(user.getEmail());return ResponseEntity.ok(ApiResponse.ok(tokens.issue(user,displayName)));
    }
    @PostMapping("/refresh") public ApiResponse<Map<String,Object>> refresh(@RequestBody RefreshRequest request){return ApiResponse.ok(tokens.refresh(request.refreshToken()));}
    @PostMapping("/logout") public ApiResponse<Map<String,String>> logout(@RequestBody(required=false) RefreshRequest request){tokens.revoke(request==null?null:request.refreshToken());return ApiResponse.ok(Map.of("message","Đã đăng xuất."));}

    @ExceptionHandler(AuthException.class) public ResponseEntity<ApiResponse<?>> authError(AuthException ex){return error(HttpStatus.UNAUTHORIZED,ex.getMessage());}
    private ResponseEntity<ApiResponse<?>> error(HttpStatus status,String message){return ResponseEntity.status(status).body(ApiResponse.error(message));}
    public record RegisterRequest(String email,String password,String displayName){}
    public record LoginRequest(String email,String password){}
    public record RefreshRequest(String refreshToken){}
}
