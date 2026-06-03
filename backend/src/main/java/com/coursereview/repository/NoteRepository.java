package com.coursereview.repository;

import com.coursereview.entity.Note;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NoteRepository extends JpaRepository<Note, Integer> {

    @EntityGraph(attributePaths = "course")
    @Override
    Optional<Note> findById(Integer id);

    @EntityGraph(attributePaths = "course")
    List<Note> findByUserIdOrderByUpdateTimeDesc(Integer userId);
    List<Note> findByUserIdAndCourseId(Integer userId, Integer courseId);
}
