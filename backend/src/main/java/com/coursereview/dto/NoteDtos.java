package com.coursereview.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class NoteDtos {

    public record NoteRequest(
            @NotNull(message = "课程ID不能为空") Integer courseId,
            @Size(max = 150, message = "章节标题不能超过 150 字") String chapter,
            @NotBlank(message = "笔记内容不能为空") String content) {
    }

    public record NoteUpdateRequest(
            @Size(max = 150, message = "章节标题不能超过 150 字") String chapter,
            @NotBlank(message = "笔记内容不能为空") String content) {
    }
}
