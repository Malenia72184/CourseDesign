package com.coursereview.controller;

import com.coursereview.common.ApiResponse;
import com.coursereview.dto.AdminDtos.ProfileUpdateRequest;
import com.coursereview.entity.User;
import com.coursereview.security.AppUserDetails;
import com.coursereview.service.UserService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ApiResponse<User> me(@AuthenticationPrincipal AppUserDetails user) {
        return ApiResponse.ok(userService.getById(user.getId()));
    }

    @GetMapping("/me/summary")
    public ApiResponse<Map<String, Object>> summary(@AuthenticationPrincipal AppUserDetails user) {
        return ApiResponse.ok(userService.activitySummary(user.getId()));
    }

    @PutMapping("/me")
    public ApiResponse<User> updateProfile(@AuthenticationPrincipal AppUserDetails user,
                                           @Valid @RequestBody ProfileUpdateRequest req) {
        return ApiResponse.ok("资料已更新", userService.updateProfile(user.getId(), req));
    }
}
