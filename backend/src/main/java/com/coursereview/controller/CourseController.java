package com.coursereview.controller;

import com.coursereview.common.ApiResponse;
import com.coursereview.common.PageResult;
import com.coursereview.entity.Course;
import com.coursereview.service.CourseService;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courses")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    /** 多条件组合查询 + 排序 + 分页 */
    @GetMapping
    public ApiResponse<PageResult<Course>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String platform,
            @RequestParam(required = false) Integer instId,
            @RequestParam(required = false) BigDecimal minRating,
            @RequestParam(required = false) BigDecimal maxRating,
            @RequestParam(defaultValue = "rating") String sortBy,
            @RequestParam(defaultValue = "desc") String order,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ApiResponse.ok(courseService.search(keyword, category, difficulty, platform,
                instId, minRating, maxRating, sortBy, order, page, size));
    }

    /** 热门课程（视图） */
    @GetMapping("/hot")
    public ApiResponse<List<Map<String, Object>>> hot() {
        return ApiResponse.ok(courseService.hot());
    }

    /** 课程对比（附加功能） */
    @GetMapping("/compare")
    public ApiResponse<List<Course>> compare(@RequestParam List<Integer> ids) {
        return ApiResponse.ok(courseService.compare(ids));
    }

    @GetMapping("/{id}")
    public ApiResponse<Course> detail(@PathVariable Integer id) {
        return ApiResponse.ok(courseService.getById(id));
    }

    /** 课程评论（存储过程） */
    @GetMapping("/{id}/comments")
    public ApiResponse<List<Map<String, Object>>> comments(@PathVariable Integer id) {
        return ApiResponse.ok(courseService.comments(id));
    }

    /** 评分分布（详情页图表） */
    @GetMapping("/{id}/score-distribution")
    public ApiResponse<List<Map<String, Object>>> scoreDistribution(@PathVariable Integer id) {
        return ApiResponse.ok(courseService.scoreDistribution(id));
    }
}
