package com.coursereview.controller;

import com.coursereview.common.ApiResponse;
import com.coursereview.dto.FavoriteDtos.FavoriteRequest;
import com.coursereview.dto.FavoriteDtos.ProgressRequest;
import com.coursereview.entity.Favorite;
import com.coursereview.security.AppUserDetails;
import com.coursereview.service.FavoriteService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/favorites")
public class FavoriteController {

    private final FavoriteService favoriteService;

    public FavoriteController(FavoriteService favoriteService) {
        this.favoriteService = favoriteService;
    }

    @GetMapping
    public ApiResponse<List<Favorite>> mine(@AuthenticationPrincipal AppUserDetails user) {
        return ApiResponse.ok(favoriteService.myFavorites(user.getId()));
    }

    @GetMapping("/check/{courseId}")
    public ApiResponse<Boolean> check(@AuthenticationPrincipal AppUserDetails user,
                                      @PathVariable Integer courseId) {
        return ApiResponse.ok(favoriteService.isFavorited(user.getId(), courseId));
    }

    @PostMapping
    public ApiResponse<Void> add(@AuthenticationPrincipal AppUserDetails user,
                                 @Valid @RequestBody FavoriteRequest req) {
        favoriteService.add(user.getId(), req.courseId());
        return ApiResponse.ok("收藏成功", null);
    }

    @DeleteMapping("/{courseId}")
    public ApiResponse<Void> remove(@AuthenticationPrincipal AppUserDetails user,
                                    @PathVariable Integer courseId) {
        favoriteService.remove(user.getId(), courseId);
        return ApiResponse.ok("已取消收藏", null);
    }

    @PutMapping("/{courseId}/progress")
    public ApiResponse<Favorite> updateProgress(@AuthenticationPrincipal AppUserDetails user,
                                                @PathVariable Integer courseId,
                                                @Valid @RequestBody ProgressRequest req) {
        return ApiResponse.ok("进度已更新", favoriteService.updateProgress(user.getId(), courseId, req.progress()));
    }
}
