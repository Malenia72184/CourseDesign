package com.coursereview.service;

import com.coursereview.repository.SqlObjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class ReportService {

    private final SqlObjectRepository sqlObjectRepository;

    public ReportService(SqlObjectRepository sqlObjectRepository) {
        this.sqlObjectRepository = sqlObjectRepository;
    }

    /** 教师教学统计报表：查询视图 TeacherCourseStatsView */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> teacherStats() {
        return sqlObjectRepository.teacherCourseStats();
    }
}
