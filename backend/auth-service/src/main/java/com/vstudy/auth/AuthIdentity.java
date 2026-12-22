package com.vstudy.auth;

import com.vstudy.common.security.JwtUtil;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
public class AuthIdentity {
    private final JwtUtil jwt;
    public AuthIdentity(JwtUtil jwt){this.jwt=jwt;}
    public Long requireUserId(String authorization){return parse(authorization).userId();}
    public void requireAdmin(String authorization){if(!"ADMIN".equalsIgnoreCase(parse(authorization).role()))throw new ResponseStatusException(HttpStatus.FORBIDDEN,"Chỉ quản trị viên được thực hiện thao tác này.");}
    private Identity parse(String header){
        if(header==null||!header.startsWith("Bearer "))throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Cần đăng nhập.");
        String token=header.substring(7);try{return new Identity(jwt.userId(token),jwt.role(token));}
        catch(Exception ex){throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Phiên đăng nhập không hợp lệ hoặc đã hết hạn.");}
    }
    private record Identity(Long userId,String role){}
}
