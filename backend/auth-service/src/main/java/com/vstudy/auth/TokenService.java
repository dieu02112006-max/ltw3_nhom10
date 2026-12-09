package com.vstudy.auth;

import com.vstudy.common.security.JwtUtil;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TokenService {
    private static final long ACCESS_TTL_MS=15*60*1000L;
    private static final int REFRESH_TTL_DAYS=30;
    private final JwtUtil jwt;private final RefreshTokenRepository refreshTokens;private final UserRepository users;private final ProfileRepository profiles;
    private final SecureRandom random=new SecureRandom();
    public TokenService(JwtUtil jwt,RefreshTokenRepository refreshTokens,UserRepository users,ProfileRepository profiles){this.jwt=jwt;this.refreshTokens=refreshTokens;this.users=users;this.profiles=profiles;}

    @Transactional public Map<String,Object> issue(UserAccount user,String displayName){
        byte[] bytes=new byte[48];random.nextBytes(bytes);String raw=Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        refreshTokens.save(new RefreshToken(user.getId(),hash(raw),LocalDateTime.now().plusDays(REFRESH_TTL_DAYS)));
        return session(user,displayName,raw);
    }
    @Transactional public Map<String,Object> refresh(String raw){
        if(raw==null||raw.isBlank())throw new AuthException("Refresh token không hợp lệ.");
        RefreshToken saved=refreshTokens.findByTokenHash(hash(raw)).orElseThrow(()->new AuthException("Refresh token không hợp lệ."));
        if(saved.isRevoked()||!saved.getExpiresAt().isAfter(LocalDateTime.now()))throw new AuthException("Refresh token đã hết hạn hoặc bị thu hồi.");
        UserAccount user=users.findById(saved.getUserId()).orElseThrow(()->new AuthException("Tài khoản không tồn tại."));
        if(!"ACTIVE".equalsIgnoreCase(user.getStatus()))throw new AuthException("Tài khoản hiện không thể đăng nhập.");
        saved.revoke();return issue(user,profiles.findById(user.getId()).map(Profile::getDisplayName).orElse(user.getEmail()));
    }
    @Transactional public void revoke(String raw){if(raw==null||raw.isBlank())return;refreshTokens.findByTokenHash(hash(raw)).ifPresent(RefreshToken::revoke);}
    @Transactional public void revokeAll(Long userId){refreshTokens.findAllByUserIdAndRevokedFalse(userId).forEach(RefreshToken::revoke);}
    private Map<String,Object> session(UserAccount user,String displayName,String refreshToken){
        return Map.of("accessToken",jwt.create(user.getId(),user.getRole(),ACCESS_TTL_MS),"refreshToken",refreshToken,
                "expiresIn",ACCESS_TTL_MS/1000,"user",Map.of("id",user.getId(),"email",user.getEmail(),"displayName",displayName,"role",user.getRole()));
    }
    private String hash(String raw){try{return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8)));}catch(Exception ex){throw new IllegalStateException("SHA-256 is unavailable",ex);}}
}
