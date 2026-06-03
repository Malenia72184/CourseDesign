package com.coursereview.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ReviewDtos {

    public record ReviewRequest(
            @NotNull(message = "课程ID不能为空") Integer courseId,
            @NotNull(message = "评分不能为空")
            @Min(value = 1, message = "评分最低 1 分")
            @Max(value = 5, message = "评分最高 5 分") Short score,
            @Size(max = 1000, message = "评论不能超过 1000 字") String comment) {
    }

    public record ReviewUpdateRequest(
            @NotNull(message = "评分不能为空")
            @Min(value = 1, message = "评分最低 1 分")
            @Max(value = 5, message = "评分最高 5 分") Short score,
            @Size(max = 1000, message = "评论不能超过 1000 字") String comment) {
    }
}
