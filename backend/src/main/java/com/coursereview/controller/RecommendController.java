package com.coursereview.controller;

import com.coursereview.common.ApiResponse;
import com.coursereview.security.AppUserDetails;
import com.coursereview.service.RecommendService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recommend")
public class RecommendController {

    private final RecommendService recommendService;

    public RecommendController(RecommendService recommendService) {
        this.recommendService = recommendService;
    }

    /** 个性化推荐（存储过程 RecommendCoursesByUser） */
    @GetMapping
    public ApiResponse<List<Map<String, Object>>> recommend(
            @AuthenticationPrincipal AppUserDetails user,
            @RequestParam(defaultValue = "4.0") double minRating,
            @RequestParam(defaultValue = "8") int topN) {
        return ApiResponse.ok(recommendService.recommend(user.getId(), minRating, topN));
    }
}
