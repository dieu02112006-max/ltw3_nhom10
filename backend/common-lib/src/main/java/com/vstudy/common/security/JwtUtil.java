package com.vstudy.common.security;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import javax.crypto.SecretKey;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
public class JwtUtil {
    private final SecretKey key;
    public JwtUtil(String secret) { key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8)); }
    public String create(Long userId, String role, long ttlMillis) {
        return Jwts.builder().subject(userId.toString()).claim("role", role).issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + ttlMillis)).signWith(key).compact();
    }
    public Long userId(String token) {
        return Long.valueOf(Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload().getSubject());
    }
<<<<<<< HEAD
    public String role(String token) {
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload().get("role", String.class);
    }
=======
>>>>>>> origin/main
}
