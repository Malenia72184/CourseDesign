package com.coursereview.repository;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

/**
 * 直接调用数据库中的视图与存储过程（体现数据库对象的应用）。
 */
@Repository
public class SqlObjectRepository {

    private final JdbcTemplate jdbcTemplate;
    private final NamedParameterJdbcTemplate namedJdbc;

    public SqlObjectRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
        this.namedJdbc = new NamedParameterJdbcTemplate(jdbcTemplate);
    }

    /* ===================== 视图 ===================== */

    public List<Map<String, Object>> highRatedCourses() {
        return jdbcTemplate.queryForList(
                "SELECT * FROM dbo.HighRatedCoursesView ORDER BY Rating DESC, EnrollmentCount DESC");
    }

    public List<Map<String, Object>> teacherCourseStats() {
        return jdbcTemplate.queryForList(
                "SELECT * FROM dbo.TeacherCourseStatsView ORDER BY CourseCount DESC, AvgRating DESC");
    }

    public Map<String, Object> userActivitySummary(int userId) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT * FROM dbo.UserActivitySummaryView WHERE UserID = ?", userId);
        return rows.isEmpty() ? Map.of() : rows.get(0);
    }

    /* ===================== 存储过程 ===================== */

    public List<Map<String, Object>> getCourseComments(String courseTitle) {
        return namedJdbc.queryForList(
                "EXEC dbo.GetCourseComments @CourseTitle = :title",
                new MapSqlParameterSource("title", courseTitle));
    }

    public List<Map<String, Object>> getTeacherCourses(String teacherName) {
        return namedJdbc.queryForList(
                "EXEC dbo.GetTeacherCourses @TeacherName = :name",
                new MapSqlParameterSource("name", teacherName));
    }

    public List<Map<String, Object>> recommendCoursesByUser(int userId, double minRating, int topN) {
        return namedJdbc.queryForList(
                "EXEC dbo.RecommendCoursesByUser @UserID = :uid, @MinRating = :minRating, @TopN = :topN",
                new MapSqlParameterSource()
                        .addValue("uid", userId)
                        .addValue("minRating", minRating)
                        .addValue("topN", topN));
    }

    /** 课程评分分布（用于详情页 ECharts 柱状图） */
    public List<Map<String, Object>> scoreDistribution(int courseId) {
        return jdbcTemplate.queryForList(
                "SELECT Score, COUNT(*) AS Cnt FROM dbo.Reviews WHERE CourseID = ? GROUP BY Score ORDER BY Score",
                courseId);
    }
}
