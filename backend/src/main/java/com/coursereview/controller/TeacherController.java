package com.coursereview.controller;

import com.coursereview.common.ApiResponse;
import com.coursereview.entity.Teacher;
import com.coursereview.service.TeacherService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/teachers")
public class TeacherController {

    private final TeacherService teacherService;

    public TeacherController(TeacherService teacherService) {
        this.teacherService = teacherService;
    }

    @GetMapping
    public ApiResponse<List<Teacher>> list(@RequestParam(required = false) String name) {
        return ApiResponse.ok(teacherService.list(name));
    }

    @GetMapping("/{id}")
    public ApiResponse<Teacher> detail(@PathVariable Integer id) {
        return ApiResponse.ok(teacherService.getById(id));
    }

    /** 教师课程（存储过程 GetTeacherCourses） */
    @GetMapping("/{id}/courses")
    public ApiResponse<List<Map<String, Object>>> courses(@PathVariable Integer id) {
        return ApiResponse.ok(teacherService.courses(id));
    }
}
