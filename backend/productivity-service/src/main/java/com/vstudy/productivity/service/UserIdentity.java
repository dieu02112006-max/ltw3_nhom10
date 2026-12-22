package com.vstudy.productivity.service;

import com.vstudy.common.security.JwtUtil;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
public class UserIdentity {
    private final JwtUtil jwt;
    public UserIdentity(JwtUtil jwt){this.jwt=jwt;}
    public Long requireUserId(String authorization){
        if(authorization==null||!authorization.startsWith("Bearer "))throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Cần đăng nhập.");
        try{return jwt.userId(authorization.substring(7));}
        catch(Exception ex){throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Phiên đăng nhập không hợp lệ hoặc đã hết hạn.");}
    }
}
