package com.coursereview.controller;

import com.coursereview.common.ApiResponse;
import com.coursereview.dto.AuthDtos.AuthResponse;
import com.coursereview.dto.AuthDtos.LoginRequest;
import com.coursereview.dto.AuthDtos.RegisterRequest;
import com.coursereview.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ApiResponse<AuthResponse> register(@Valid @RequestBody RegisterRequest req) {
        return ApiResponse.ok("注册成功", authService.register(req));
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        return ApiResponse.ok("登录成功", authService.login(req));
    }
}
