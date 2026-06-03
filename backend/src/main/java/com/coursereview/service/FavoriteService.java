package com.coursereview.service;

import com.coursereview.entity.Favorite;
import com.coursereview.entity.FavoriteId;
import com.coursereview.exception.ApiException;
import com.coursereview.repository.CourseRepository;
import com.coursereview.repository.FavoriteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class FavoriteService {

    private final FavoriteRepository favoriteRepository;
    private final CourseRepository courseRepository;

    public FavoriteService(FavoriteRepository favoriteRepository, CourseRepository courseRepository) {
        this.favoriteRepository = favoriteRepository;
        this.courseRepository = courseRepository;
    }

    /** 收藏课程（触发器自动更新学习人数） */
    @Transactional
    public void add(Integer userId, Integer courseId) {
        if (!courseRepository.existsById(courseId)) {
            throw ApiException.notFound("课程不存在");
        }
        if (favoriteRepository.existsByIdUserIdAndIdCourseId(userId, courseId)) {
            throw ApiException.conflict("已收藏该课程");
        }
        Favorite favorite = new Favorite();
        favorite.setId(new FavoriteId(userId, courseId));
        favorite.setCourse(courseRepository.findById(courseId)
                .orElseThrow(() -> ApiException.notFound("课程不存在")));
        favorite.setProgress(BigDecimal.ZERO);
        favorite.setCompleted(false);
        favoriteRepository.save(favorite);
    }

    @Transactional
    public void remove(Integer userId, Integer courseId) {
        FavoriteId id = new FavoriteId(userId, courseId);
        if (!favoriteRepository.existsById(id)) {
            throw ApiException.notFound("尚未收藏该课程");
        }
        favoriteRepository.deleteById(id);
    }

    @Transactional
    public Favorite updateProgress(Integer userId, Integer courseId, BigDecimal progress) {
        Favorite favorite = favoriteRepository.findById(new FavoriteId(userId, courseId))
                .orElseThrow(() -> ApiException.notFound("尚未收藏该课程"));
        favorite.setProgress(progress);
        favorite.setCompleted(progress.compareTo(BigDecimal.valueOf(100)) >= 0);
        return favoriteRepository.save(favorite);
    }

    @Transactional(readOnly = true)
    public List<Favorite> myFavorites(Integer userId) {
        return favoriteRepository.findByIdUserId(userId);
    }

    @Transactional(readOnly = true)
    public boolean isFavorited(Integer userId, Integer courseId) {
        return favoriteRepository.existsByIdUserIdAndIdCourseId(userId, courseId);
    }
}
