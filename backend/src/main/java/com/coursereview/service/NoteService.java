package com.coursereview.service;

import com.coursereview.dto.NoteDtos.NoteRequest;
import com.coursereview.dto.NoteDtos.NoteUpdateRequest;
import com.coursereview.entity.Course;
import com.coursereview.entity.Note;
import com.coursereview.exception.ApiException;
import com.coursereview.repository.CourseRepository;
import com.coursereview.repository.NoteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NoteService {

    private final NoteRepository noteRepository;
    private final CourseRepository courseRepository;

    public NoteService(NoteRepository noteRepository, CourseRepository courseRepository) {
        this.noteRepository = noteRepository;
        this.courseRepository = courseRepository;
    }

    @Transactional
    public Note add(Integer userId, NoteRequest req) {
        if (!courseRepository.existsById(req.courseId())) {
            throw ApiException.notFound("课程不存在");
        }
        Course course = courseRepository.findById(req.courseId())
                .orElseThrow(() -> ApiException.notFound("课程不存在"));
        Note note = new Note();
        note.setUserId(userId);
        note.setCourseId(req.courseId());
        note.setCourse(course);
        note.setChapter(req.chapter());
        note.setContent(req.content());
        note.setUpdateTime(LocalDateTime.now());
        return noteRepository.save(note);
    }

    @Transactional
    public Note update(Integer userId, Integer noteId, NoteUpdateRequest req) {
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> ApiException.notFound("笔记不存在"));
        if (!note.getUserId().equals(userId)) {
            throw ApiException.forbidden("只能修改自己的笔记");
        }
        note.setChapter(req.chapter());
        note.setContent(req.content());
        note.setUpdateTime(LocalDateTime.now());
        noteRepository.save(note);
        return noteRepository.findById(noteId)
                .orElseThrow(() -> ApiException.notFound("笔记不存在"));
    }

    @Transactional
    public void delete(Integer userId, Integer noteId) {
        Note note = noteRepository.findById(noteId)
                .orElseThrow(() -> ApiException.notFound("笔记不存在"));
        if (!note.getUserId().equals(userId)) {
            throw ApiException.forbidden("只能删除自己的笔记");
        }
        noteRepository.delete(note);
    }

    @Transactional(readOnly = true)
    public List<Note> myNotes(Integer userId) {
        return noteRepository.findByUserIdOrderByUpdateTimeDesc(userId);
    }
}
