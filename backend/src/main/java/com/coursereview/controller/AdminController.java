package com.coursereview.controller;

import com.coursereview.common.ApiResponse;
import com.coursereview.dto.AdminDtos.AdminUserRequest;
import com.coursereview.dto.AdminDtos.CourseRequest;
import com.coursereview.dto.AdminDtos.InstitutionRequest;
import com.coursereview.dto.AdminDtos.TeacherRequest;
import com.coursereview.entity.Course;
import com.coursereview.entity.Institution;
import com.coursereview.entity.Teacher;
import com.coursereview.entity.User;
import com.coursereview.service.CourseService;
import com.coursereview.service.InstitutionService;
import com.coursereview.service.TeacherService;
import com.coursereview.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 管理员后台：课程 / 教师 / 机构 / 用户 的增删改查。
 * 路径前缀 /api/admin/** 在 SecurityConfig 中要求 ROLE_ADMIN。
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final CourseService courseService;
    private final TeacherService teacherService;
    private final InstitutionService institutionService;
    private final UserService userService;

    public AdminController(CourseService courseService, TeacherService teacherService,
                           InstitutionService institutionService, UserService userService) {
        this.courseService = courseService;
        this.teacherService = teacherService;
        this.institutionService = institutionService;
        this.userService = userService;
    }

    /* ===================== 课程 ===================== */
    @PostMapping("/courses")
    public ApiResponse<Course> createCourse(@Valid @RequestBody CourseRequest req) {
        return ApiResponse.ok("课程已创建", courseService.create(req));
    }

    @PutMapping("/courses/{id}")
    public ApiResponse<Course> updateCourse(@PathVariable Integer id, @Valid @RequestBody CourseRequest req) {
        return ApiResponse.ok("课程已更新", courseService.update(id, req));
    }

    @DeleteMapping("/courses/{id}")
    public ApiResponse<Void> deleteCourse(@PathVariable Integer id) {
        courseService.delete(id);
        return ApiResponse.ok("课程已删除", null);
    }

    /* ===================== 教师 ===================== */
    @PostMapping("/teachers")
    public ApiResponse<Teacher> createTeacher(@Valid @RequestBody TeacherRequest req) {
        return ApiResponse.ok("教师已创建", teacherService.create(req));
    }

    @PutMapping("/teachers/{id}")
    public ApiResponse<Teacher> updateTeacher(@PathVariable Integer id, @Valid @RequestBody TeacherRequest req) {
        return ApiResponse.ok("教师已更新", teacherService.update(id, req));
    }

    @DeleteMapping("/teachers/{id}")
    public ApiResponse<Void> deleteTeacher(@PathVariable Integer id) {
        teacherService.delete(id);
        return ApiResponse.ok("教师已删除", null);
    }

    /* ===================== 机构 ===================== */
    @PostMapping("/institutions")
    public ApiResponse<Institution> createInstitution(@Valid @RequestBody InstitutionRequest req) {
        return ApiResponse.ok("机构已创建", institutionService.create(req));
    }

    @PutMapping("/institutions/{id}")
    public ApiResponse<Institution> updateInstitution(@PathVariable Integer id, @Valid @RequestBody InstitutionRequest req) {
        return ApiResponse.ok("机构已更新", institutionService.update(id, req));
    }

    @DeleteMapping("/institutions/{id}")
    public ApiResponse<Void> deleteInstitution(@PathVariable Integer id) {
        institutionService.delete(id);
        return ApiResponse.ok("机构已删除", null);
    }

    /* ===================== 用户 ===================== */
    @GetMapping("/users")
    public ApiResponse<List<User>> listUsers() {
        return ApiResponse.ok(userService.list());
    }

    @PostMapping("/users")
    public ApiResponse<User> createUser(@Valid @RequestBody AdminUserRequest req) {
        return ApiResponse.ok("用户已创建", userService.create(req));
    }

    @PutMapping("/users/{id}")
    public ApiResponse<User> updateUser(@PathVariable Integer id, @Valid @RequestBody AdminUserRequest req) {
        return ApiResponse.ok("用户已更新", userService.update(id, req));
    }

    @DeleteMapping("/users/{id}")
    public ApiResponse<Void> deleteUser(@PathVariable Integer id) {
        userService.delete(id);
        return ApiResponse.ok("用户已删除", null);
    }
}
