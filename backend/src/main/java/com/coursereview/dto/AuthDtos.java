package com.coursereview.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record LoginRequest(
            @NotBlank(message = "用户名不能为空") String username,
            @NotBlank(message = "密码不能为空") String password) {
    }

    public record RegisterRequest(
            @NotBlank(message = "用户名不能为空")
            @Size(min = 3, max = 50, message = "用户名长度需在 3-50 之间") String username,
            @NotBlank(message = "密码不能为空")
            @Size(min = 6, max = 100, message = "密码至少 6 位") String password,
            @Email(message = "邮箱格式不正确") String email,
            String occupation) {
    }

    public record AuthResponse(
            String token,
            Integer userId,
            String username,
            String role,
            String avatarUrl) {
    }
}
