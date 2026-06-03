package com.coursereview.controller;

import com.coursereview.common.ApiResponse;
import com.coursereview.dto.ReviewDtos.ReviewRequest;
import com.coursereview.dto.ReviewDtos.ReviewUpdateRequest;
import com.coursereview.entity.Review;
import com.coursereview.security.AppUserDetails;
import com.coursereview.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @PostMapping
    public ApiResponse<Review> add(@AuthenticationPrincipal AppUserDetails user,
                                   @Valid @RequestBody ReviewRequest req) {
        return ApiResponse.ok("评价成功", reviewService.add(user.getId(), req));
    }

    @PutMapping("/{id}")
    public ApiResponse<Review> update(@AuthenticationPrincipal AppUserDetails user,
                                      @PathVariable Integer id,
                                      @Valid @RequestBody ReviewUpdateRequest req) {
        return ApiResponse.ok("修改成功", reviewService.update(user.getId(), id, req));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@AuthenticationPrincipal AppUserDetails user,
                                    @PathVariable Integer id) {
        reviewService.delete(user.getId(), user.getRole(), id);
        return ApiResponse.ok("删除成功", null);
    }

    @GetMapping("/mine")
    public ApiResponse<List<Review>> mine(@AuthenticationPrincipal AppUserDetails user) {
        return ApiResponse.ok(reviewService.myReviews(user.getId()));
    }
}
