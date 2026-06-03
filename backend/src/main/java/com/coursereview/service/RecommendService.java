package com.coursereview.service;

import com.coursereview.repository.SqlObjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class RecommendService {

    private final SqlObjectRepository sqlObjectRepository;

    public RecommendService(SqlObjectRepository sqlObjectRepository) {
        this.sqlObjectRepository = sqlObjectRepository;
    }

    /** 个性化推荐：调用存储过程 RecommendCoursesByUser */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> recommend(Integer userId, double minRating, int topN) {
        return sqlObjectRepository.recommendCoursesByUser(userId, minRating, topN);
    }
}
