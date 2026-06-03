package com.coursereview.service;

import com.coursereview.dto.ReviewDtos.ReviewRequest;
import com.coursereview.dto.ReviewDtos.ReviewUpdateRequest;
import com.coursereview.entity.Review;
import com.coursereview.exception.ApiException;
import com.coursereview.repository.CourseRepository;
import com.coursereview.repository.ReviewRepository;
import com.coursereview.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final CourseRepository courseRepository;
    private final UserRepository userRepository;

    public ReviewService(ReviewRepository reviewRepository, CourseRepository courseRepository,
                         UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
    }

    /** 新增评分/评论：同一用户对同一课程仅一条（触发器自动更新课程评分） */
    @Transactional
    public Review add(Integer userId, ReviewRequest req) {
        if (!courseRepository.existsById(req.courseId())) {
            throw ApiException.notFound("课程不存在");
        }
        if (reviewRepository.existsByUserIdAndCourseId(userId, req.courseId())) {
            throw ApiException.conflict("您已评价过该课程，请修改原有评价");
        }
        Review review = new Review();
        review.setUser(userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("用户不存在")));
        review.setCourse(courseRepository.findById(req.courseId())
                .orElseThrow(() -> ApiException.notFound("课程不存在")));
        review.setScore(req.score());
        review.setComment(req.comment());
        return reviewRepository.save(review);
    }

    @Transactional
    public Review update(Integer userId, Integer reviewId, ReviewUpdateRequest req) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> ApiException.notFound("评论不存在"));
        if (!review.getUser().getId().equals(userId)) {
            throw ApiException.forbidden("只能修改自己的评论");
        }
        review.setScore(req.score());
        review.setComment(req.comment());
        reviewRepository.save(review);
        return reviewRepository.findById(reviewId)
                .orElseThrow(() -> ApiException.notFound("评论不存在"));
    }

    @Transactional
    public void delete(Integer userId, String role, Integer reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> ApiException.notFound("评论不存在"));
        if (!review.getUser().getId().equals(userId) && !"ADMIN".equals(role)) {
            throw ApiException.forbidden("只能删除自己的评论");
        }
        reviewRepository.delete(review);
    }

    @Transactional(readOnly = true)
    public List<Review> byCourse(Integer courseId) {
        return reviewRepository.findByCourseIdOrderByReviewDateDesc(courseId);
    }

    @Transactional(readOnly = true)
    public List<Review> myReviews(Integer userId) {
        return reviewRepository.findByUserIdOrderByReviewDateDesc(userId);
    }
}
