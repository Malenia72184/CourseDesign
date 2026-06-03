package com.coursereview.service;

import com.coursereview.dto.AdminDtos.AdminUserRequest;
import com.coursereview.dto.AdminDtos.ProfileUpdateRequest;
import com.coursereview.entity.User;
import com.coursereview.exception.ApiException;
import com.coursereview.repository.SqlObjectRepository;
import com.coursereview.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final SqlObjectRepository sqlObjectRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, SqlObjectRepository sqlObjectRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.sqlObjectRepository = sqlObjectRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public User getById(Integer id) {
        return userRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("用户不存在"));
    }

    /** 用户活动汇总：查询视图 UserActivitySummaryView */
    @Transactional(readOnly = true)
    public Map<String, Object> activitySummary(Integer userId) {
        return sqlObjectRepository.userActivitySummary(userId);
    }

    @Transactional
    public User updateProfile(Integer userId, ProfileUpdateRequest req) {
        User user = getById(userId);
        user.setEmail(req.email());
        user.setOccupation(req.occupation());
        user.setAvatarUrl(req.avatarUrl());
        return userRepository.save(user);
    }

    /* ===================== 管理员 ===================== */

    @Transactional(readOnly = true)
    public List<User> list() {
        return userRepository.findAll();
    }

    @Transactional
    public User create(AdminUserRequest req) {
        if (userRepository.existsByUsername(req.username())) {
            throw ApiException.conflict("用户名已存在");
        }
        if (req.password() == null || req.password().isBlank()) {
            throw ApiException.badRequest("新建用户必须设置密码");
        }
        User user = new User();
        user.setUsername(req.username());
        user.setPassword(passwordEncoder.encode(req.password()));
        user.setEmail(req.email());
        user.setOccupation(req.occupation());
        user.setRole(req.role());
        return userRepository.save(user);
    }

    @Transactional
    public User update(Integer id, AdminUserRequest req) {
        User user = getById(id);
        user.setEmail(req.email());
        user.setOccupation(req.occupation());
        user.setRole(req.role());
        if (req.password() != null && !req.password().isBlank()) {
            user.setPassword(passwordEncoder.encode(req.password()));
        }
        return userRepository.save(user);
    }

    @Transactional
    public void delete(Integer id) {
        if (!userRepository.existsById(id)) {
            throw ApiException.notFound("用户不存在");
        }
        userRepository.deleteById(id);
    }
}
