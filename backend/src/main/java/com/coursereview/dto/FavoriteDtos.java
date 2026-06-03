package com.coursereview.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class FavoriteDtos {

    public record FavoriteRequest(
            @NotNull(message = "课程ID不能为空") Integer courseId) {
    }

    public record ProgressRequest(
            @NotNull(message = "进度不能为空")
            @DecimalMin(value = "0", message = "进度最小为 0")
            @DecimalMax(value = "100", message = "进度最大为 100") BigDecimal progress) {
    }
}
