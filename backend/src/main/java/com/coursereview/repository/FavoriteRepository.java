package com.coursereview.repository;

import com.coursereview.entity.Favorite;
import com.coursereview.entity.FavoriteId;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FavoriteRepository extends JpaRepository<Favorite, FavoriteId> {

    @EntityGraph(attributePaths = "course")
    List<Favorite> findByIdUserId(Integer userId);
    boolean existsByIdUserIdAndIdCourseId(Integer userId, Integer courseId);
}
