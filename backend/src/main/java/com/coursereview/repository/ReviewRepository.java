package com.coursereview.repository;

import com.coursereview.entity.Review;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Integer> {

    @EntityGraph(attributePaths = {"course", "user"})
    @Override
    Optional<Review> findById(Integer id);

    @EntityGraph(attributePaths = {"course", "user"})
    List<Review> findByCourseIdOrderByReviewDateDesc(Integer courseId);

    @EntityGraph(attributePaths = {"course", "user"})
    List<Review> findByUserIdOrderByReviewDateDesc(Integer userId);
    Optional<Review> findByUserIdAndCourseId(Integer userId, Integer courseId);
    boolean existsByUserIdAndCourseId(Integer userId, Integer courseId);

    // Score 分布（用于详情页评分分布图）
    List<Review> findByCourseId(Integer courseId);
}
