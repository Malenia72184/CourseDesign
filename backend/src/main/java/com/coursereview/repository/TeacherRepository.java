package com.coursereview.repository;

import com.coursereview.entity.Teacher;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TeacherRepository extends JpaRepository<Teacher, Integer> {

    @EntityGraph(attributePaths = "institution")
    @Override
    Optional<Teacher> findById(Integer id);

    @EntityGraph(attributePaths = "institution")
    @Override
    List<Teacher> findAll();

    @EntityGraph(attributePaths = "institution")
    List<Teacher> findByNameContaining(String name);
}
