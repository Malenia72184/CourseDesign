package com.coursereview.controller;

import com.coursereview.common.ApiResponse;
import com.coursereview.service.ReportService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    /** 教师教学统计报表（视图 TeacherCourseStatsView） */
    @GetMapping("/teacher-stats")
    public ApiResponse<List<Map<String, Object>>> teacherStats() {
        return ApiResponse.ok(reportService.teacherStats());
    }
}
