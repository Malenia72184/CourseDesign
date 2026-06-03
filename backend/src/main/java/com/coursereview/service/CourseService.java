package com.coursereview.service;

import com.coursereview.common.PageResult;
import com.coursereview.dto.AdminDtos.CourseRequest;
import com.coursereview.entity.Course;
import com.coursereview.entity.Teacher;
import com.coursereview.exception.ApiException;
import com.coursereview.repository.CourseRepository;
import com.coursereview.repository.InstitutionRepository;
import com.coursereview.repository.SqlObjectRepository;
import com.coursereview.repository.TeacherRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final SqlObjectRepository sqlObjectRepository;
    private final TeacherRepository teacherRepository;
    private final InstitutionRepository institutionRepository;

    public CourseService(CourseRepository courseRepository, SqlObjectRepository sqlObjectRepository,
                         TeacherRepository teacherRepository, InstitutionRepository institutionRepository) {
        this.courseRepository = courseRepository;
        this.sqlObjectRepository = sqlObjectRepository;
        this.teacherRepository = teacherRepository;
        this.institutionRepository = institutionRepository;
    }

    /** 多条件组合查询 + 排序 + 分页 */
    @Transactional(readOnly = true)
    public PageResult<Course> search(String keyword, String category, String difficulty,
                                     String platform, Integer instId,
                                     BigDecimal minRating, BigDecimal maxRating,
                                     String sortBy, String order,
                                     int page, int size) {

        Specification<Course> spec = (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();
            if (keyword != null && !keyword.isBlank()) {
                ps.add(cb.like(root.get("title"), "%" + keyword + "%"));
            }
            if (category != null && !category.isBlank()) {
                ps.add(cb.equal(root.get("category"), category));
            }
            if (difficulty != null && !difficulty.isBlank()) {
                ps.add(cb.equal(root.get("difficulty"), difficulty));
            }
            if (platform != null && !platform.isBlank()) {
                ps.add(cb.equal(root.get("platform"), platform));
            }
            if (instId != null) {
                ps.add(cb.equal(root.get("institution").get("id"), instId));
            }
            if (minRating != null) {
                ps.add(cb.greaterThanOrEqualTo(root.get("rating"), minRating));
            }
            if (maxRating != null) {
                ps.add(cb.lessThanOrEqualTo(root.get("rating"), maxRating));
            }
            return cb.and(ps.toArray(new Predicate[0]));
        };

        String sortField = switch (sortBy == null ? "" : sortBy) {
            case "enrollment" -> "enrollmentCount";
            case "reviews" -> "reviewCount";
            case "rating" -> "rating";
            default -> "createdAt";
        };
        Sort.Direction dir = "asc".equalsIgnoreCase(order) ? Sort.Direction.ASC : Sort.Direction.DESC;
        var pageable = PageRequest.of(Math.max(page - 1, 0), size, Sort.by(dir, sortField));

        return PageResult.of(courseRepository.findAll(spec, pageable), c -> c);
    }

    @Transactional(readOnly = true)
    public Course getById(Integer id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("课程不存在"));
    }

    /** 热门课程：调用视图 HighRatedCoursesView */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> hot() {
        return sqlObjectRepository.highRatedCourses();
    }

    /** 课程评论：调用存储过程 GetCourseComments（按课程名） */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> comments(Integer courseId) {
        Course course = getById(courseId);
        return sqlObjectRepository.getCourseComments(course.getTitle());
    }

    /** 评分分布（详情页 ECharts） */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> scoreDistribution(Integer courseId) {
        return sqlObjectRepository.scoreDistribution(courseId);
    }

    /** 课程对比（附加功能） */
    @Transactional(readOnly = true)
    public List<Course> compare(List<Integer> ids) {
        if (ids == null || ids.size() < 2) {
            throw ApiException.badRequest("请选择至少两门课程进行对比");
        }
        return ids.stream().map(this::getById).toList();
    }

    /* ===================== 管理员 CRUD ===================== */

    @Transactional
    public Course create(CourseRequest req) {
        Course course = new Course();
        applyRequest(course, req);
        return courseRepository.save(course);
    }

    @Transactional
    public Course update(Integer id, CourseRequest req) {
        Course course = getById(id);
        applyRequest(course, req);
        return courseRepository.save(course);
    }

    @Transactional
    public void delete(Integer id) {
        if (!courseRepository.existsById(id)) {
            throw ApiException.notFound("课程不存在");
        }
        courseRepository.deleteById(id);
    }

    private void applyRequest(Course course, CourseRequest req) {
        course.setTitle(req.title());
        course.setDescription(req.description());
        course.setCategory(req.category());
        course.setDifficulty(req.difficulty());
        course.setDurationHours(req.durationHours());
        course.setCoverUrl(req.coverUrl());
        course.setPlatform(req.platform());

        if (req.instId() != null) {
            course.setInstitution(institutionRepository.findById(req.instId())
                    .orElseThrow(() -> ApiException.badRequest("所选机构不存在")));
        } else {
            course.setInstitution(null);
        }

        // 添加课程时必须关联至少一位教师
        Set<Teacher> teachers = new HashSet<>();
        for (Integer tid : req.teacherIds()) {
            teachers.add(teacherRepository.findById(tid)
                    .orElseThrow(() -> ApiException.badRequest("教师ID不存在: " + tid)));
        }
        course.setTeachers(teachers);
    }
}
