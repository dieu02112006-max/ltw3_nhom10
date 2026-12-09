package com.vstudy.auth;

import com.vstudy.common.dto.ApiResponse;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users/me")
public class ProfileController {
    private final UserRepository users;private final ProfileRepository profiles;private final AuthIdentity identity;private final TokenService tokens;private final BCryptPasswordEncoder passwords=new BCryptPasswordEncoder();
    public ProfileController(UserRepository users,ProfileRepository profiles,AuthIdentity identity,TokenService tokens){this.users=users;this.profiles=profiles;this.identity=identity;this.tokens=tokens;}
    @GetMapping public ResponseEntity<ApiResponse<?>> me(@RequestHeader(value="Authorization",required=false) String auth){Long id=identity.requireUserId(auth);UserAccount user=users.findById(id).orElse(null);if(user==null)return notFound();Profile profile=profiles.findById(id).orElse(new Profile(id,user.getEmail()));return ResponseEntity.ok(ApiResponse.ok(view(user,profile)));}
    @PatchMapping @Transactional public ResponseEntity<ApiResponse<?>> update(@RequestHeader(value="Authorization",required=false) String auth,@RequestBody ProfileRequest request){Long id=identity.requireUserId(auth);UserAccount user=users.findById(id).orElse(null);if(user==null)return notFound();Profile profile=profiles.findById(id).orElse(new Profile(id,user.getEmail()));String name=request.displayName()==null?profile.getDisplayName():request.displayName().trim();String avatar=request.avatarUrl()==null?profile.getAvatarUrl():request.avatarUrl().trim();String bio=request.bio()==null?profile.getBio():request.bio().trim();if(name.isBlank()||name.length()>100)return bad("Tên hiển thị cần có từ 1 đến 100 ký tự.");if(avatar!=null&&avatar.length()>500)return bad("Đường dẫn ảnh đại diện quá dài.");if(bio!=null&&bio.length()>500)return bad("Giới thiệu không được vượt quá 500 ký tự.");profile.update(name,avatar,bio);profiles.save(profile);return ResponseEntity.ok(ApiResponse.ok(view(user,profile)));}
    @PatchMapping("/password") @Transactional public ResponseEntity<ApiResponse<?>> changePassword(@RequestHeader(value="Authorization",required=false) String auth,@RequestBody PasswordRequest request){Long id=identity.requireUserId(auth);UserAccount user=users.findById(id).orElse(null);if(user==null)return notFound();if(request.currentPassword()==null||!passwords.matches(request.currentPassword(),user.getPasswordHash()))return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(ApiResponse.error("Mật khẩu hiện tại chưa đúng."));if(request.newPassword()==null||request.newPassword().length()<8)return bad("Mật khẩu mới cần có ít nhất 8 ký tự.");if(passwords.matches(request.newPassword(),user.getPasswordHash()))return bad("Mật khẩu mới phải khác mật khẩu hiện tại.");user.setPasswordHash(passwords.encode(request.newPassword()));users.save(user);tokens.revokeAll(id);return ResponseEntity.ok(ApiResponse.ok(Map.of("message","Đổi mật khẩu thành công. Hãy đăng nhập lại.")));}
    private Map<String,Object> view(UserAccount u,Profile p){return Map.of("id",u.getId(),"email",u.getEmail(),"role",u.getRole(),"status",u.getStatus(),"displayName",p.getDisplayName(),"avatarUrl",p.getAvatarUrl()==null?"":p.getAvatarUrl(),"bio",p.getBio()==null?"":p.getBio());}
    private ResponseEntity<ApiResponse<?>> notFound(){return ResponseEntity.status(HttpStatus.NOT_FOUND).body(ApiResponse.error("Không tìm thấy tài khoản."));}
    private ResponseEntity<ApiResponse<?>> bad(String message){return ResponseEntity.badRequest().body(ApiResponse.error(message));}
    public record ProfileRequest(String displayName,String avatarUrl,String bio){}
    public record PasswordRequest(String currentPassword,String newPassword){}
}
