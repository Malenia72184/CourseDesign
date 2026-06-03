package com.coursereview.config;

import com.coursereview.entity.*;
import com.coursereview.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/**
 * 启动时初始化用户账号（BCrypt 加密）以及少量评论/收藏/笔记，
 * 用于演示评分/收藏触发器自动更新课程统计。
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final ReviewRepository reviewRepository;
    private final FavoriteRepository favoriteRepository;
    private final NoteRepository noteRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, CourseRepository courseRepository,
                           ReviewRepository reviewRepository, FavoriteRepository favoriteRepository,
                           NoteRepository noteRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.reviewRepository = reviewRepository;
        this.favoriteRepository = favoriteRepository;
        this.noteRepository = noteRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        User admin = ensureUser("admin", "admin123", "ADMIN", "admin@course.com", "管理员");
        User alice = ensureUser("alice", "user123", "USER", "alice@course.com", "学生");
        User bob = ensureUser("bob", "user123", "USER", "bob@course.com", "工程师");

        // 仅当还没有任何评论时插入演示数据（避免重复，且让触发器生效）
        if (reviewRepository.count() == 0) {
            List<Course> courses = courseRepository.findAll();
            if (courses.size() >= 3) {
                addReview(alice, courses.get(0), (short) 5, "非常经典的入门课程，强烈推荐！");
                addReview(bob, courses.get(0), (short) 4, "内容扎实，作业稍多。");
                addReview(alice, courses.get(1), (short) 5, "深度学习讲得很透彻。");
                addReview(bob, courses.get(2), (short) 4, "案例丰富，受益匪浅。");

                addFavorite(alice, courses.get(0));
                addFavorite(alice, courses.get(1));
                addFavorite(bob, courses.get(2));

                addNote(alice, courses.get(0), "第一章 绪论", "机器学习 = 从数据中自动学习规律。");
                addNote(bob, courses.get(2), "目标检测", "YOLO 系列适合实时检测场景。");
            }
        }
    }

    private User ensureUser(String username, String rawPassword, String role, String email, String occupation) {
        return userRepository.findByUsername(username).orElseGet(() -> {
            User u = new User();
            u.setUsername(username);
            u.setPassword(passwordEncoder.encode(rawPassword));
            u.setRole(role);
            u.setEmail(email);
            u.setOccupation(occupation);
            return userRepository.save(u);
        });
    }

    private void addReview(User user, Course course, short score, String comment) {
        if (reviewRepository.existsByUserIdAndCourseId(user.getId(), course.getId())) return;
        Review r = new Review();
        r.setUser(user);
        r.setCourse(course);
        r.setScore(score);
        r.setComment(comment);
        reviewRepository.save(r);
    }

    private void addFavorite(User user, Course course) {
        FavoriteId id = new FavoriteId(user.getId(), course.getId());
        if (favoriteRepository.existsById(id)) return;
        Favorite f = new Favorite();
        f.setId(id);
        f.setCourse(course);
        f.setProgress(BigDecimal.valueOf(30));
        f.setCompleted(false);
        favoriteRepository.save(f);
    }

    private void addNote(User user, Course course, String chapter, String content) {
        Note n = new Note();
        n.setUserId(user.getId());
        n.setCourseId(course.getId());
        n.setChapter(chapter);
        n.setContent(content);
        n.setUpdateTime(java.time.LocalDateTime.now());
        noteRepository.save(n);
    }
}
