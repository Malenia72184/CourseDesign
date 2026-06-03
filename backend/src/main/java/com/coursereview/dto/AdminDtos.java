package com.coursereview.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.util.List;

public class AdminDtos {

    public record CourseRequest(
            @NotBlank(message = "课程名称不能为空") String title,
            String description,
            Integer instId,
            @NotBlank(message = "课程类别不能为空") String category,
            @NotBlank(message = "难度等级不能为空") String difficulty,
            BigDecimal durationHours,
            String coverUrl,
            String platform,
            @NotEmpty(message = "课程必须关联至少一位教师") List<Integer> teacherIds) {
    }

    public record TeacherRequest(
            @NotBlank(message = "教师姓名不能为空") String name,
            String gender,
            Integer instId,
            String researchArea,
            String bio,
            String avatarUrl) {
    }

    public record InstitutionRequest(
            @NotBlank(message = "机构名称不能为空") String name,
            String country,
            String website,
            String description) {
    }

    public record AdminUserRequest(
            @NotBlank(message = "用户名不能为空") String username,
            String password,
            String email,
            String occupation,
            @NotBlank(message = "角色不能为空") String role) {
    }

    public record ProfileUpdateRequest(
            String email,
            String occupation,
            String avatarUrl) {
    }
}
