package com.coursereview.controller;

import com.coursereview.common.ApiResponse;
import com.coursereview.dto.NoteDtos.NoteRequest;
import com.coursereview.dto.NoteDtos.NoteUpdateRequest;
import com.coursereview.entity.Note;
import com.coursereview.security.AppUserDetails;
import com.coursereview.service.NoteService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notes")
public class NoteController {

    private final NoteService noteService;

    public NoteController(NoteService noteService) {
        this.noteService = noteService;
    }

    @GetMapping("/mine")
    public ApiResponse<List<Note>> mine(@AuthenticationPrincipal AppUserDetails user) {
        return ApiResponse.ok(noteService.myNotes(user.getId()));
    }

    @PostMapping
    public ApiResponse<Note> add(@AuthenticationPrincipal AppUserDetails user,
                                 @Valid @RequestBody NoteRequest req) {
        return ApiResponse.ok("笔记已保存", noteService.add(user.getId(), req));
    }

    @PutMapping("/{id}")
    public ApiResponse<Note> update(@AuthenticationPrincipal AppUserDetails user,
                                    @PathVariable Integer id,
                                    @Valid @RequestBody NoteUpdateRequest req) {
        return ApiResponse.ok("笔记已更新", noteService.update(user.getId(), id, req));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@AuthenticationPrincipal AppUserDetails user,
                                    @PathVariable Integer id) {
        noteService.delete(user.getId(), id);
        return ApiResponse.ok("笔记已删除", null);
    }
}
