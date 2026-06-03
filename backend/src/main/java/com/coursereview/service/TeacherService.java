package com.coursereview.service;

import com.coursereview.dto.AdminDtos.TeacherRequest;
import com.coursereview.entity.Institution;
import com.coursereview.entity.Teacher;
import com.coursereview.exception.ApiException;
import com.coursereview.repository.InstitutionRepository;
import com.coursereview.repository.SqlObjectRepository;
import com.coursereview.repository.TeacherRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class TeacherService {

    private final TeacherRepository teacherRepository;
    private final InstitutionRepository institutionRepository;
    private final SqlObjectRepository sqlObjectRepository;

    public TeacherService(TeacherRepository teacherRepository, InstitutionRepository institutionRepository,
                          SqlObjectRepository sqlObjectRepository) {
        this.teacherRepository = teacherRepository;
        this.institutionRepository = institutionRepository;
        this.sqlObjectRepository = sqlObjectRepository;
    }

    @Transactional(readOnly = true)
    public List<Teacher> list(String name) {
        return (name == null || name.isBlank())
                ? teacherRepository.findAll()
                : teacherRepository.findByNameContaining(name);
    }

    @Transactional(readOnly = true)
    public Teacher getById(Integer id) {
        return teacherRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("教师不存在"));
    }

    /** 教师课程：调用存储过程 GetTeacherCourses */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> courses(Integer id) {
        Teacher teacher = getById(id);
        return sqlObjectRepository.getTeacherCourses(teacher.getName());
    }

    @Transactional
    public Teacher create(TeacherRequest req) {
        Teacher teacher = new Teacher();
        applyRequest(teacher, req);
        return teacherRepository.save(teacher);
    }

    @Transactional
    public Teacher update(Integer id, TeacherRequest req) {
        Teacher teacher = getById(id);
        applyRequest(teacher, req);
        return teacherRepository.save(teacher);
    }

    @Transactional
    public void delete(Integer id) {
        if (!teacherRepository.existsById(id)) {
            throw ApiException.notFound("教师不存在");
        }
        teacherRepository.deleteById(id);
    }

    private void applyRequest(Teacher teacher, TeacherRequest req) {
        teacher.setName(req.name());
        teacher.setGender(req.gender());
        teacher.setResearchArea(req.researchArea());
        teacher.setBio(req.bio());
        teacher.setAvatarUrl(req.avatarUrl());
        if (req.instId() != null) {
            Institution inst = institutionRepository.findById(req.instId())
                    .orElseThrow(() -> ApiException.badRequest("所选机构不存在"));
            teacher.setInstitution(inst);
        } else {
            teacher.setInstitution(null);
        }
    }
}
