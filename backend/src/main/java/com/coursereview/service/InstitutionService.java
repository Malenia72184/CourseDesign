package com.coursereview.service;

import com.coursereview.dto.AdminDtos.InstitutionRequest;
import com.coursereview.entity.Institution;
import com.coursereview.exception.ApiException;
import com.coursereview.repository.InstitutionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InstitutionService {

    private final InstitutionRepository institutionRepository;

    public InstitutionService(InstitutionRepository institutionRepository) {
        this.institutionRepository = institutionRepository;
    }

    @Transactional(readOnly = true)
    public List<Institution> list(String name) {
        return (name == null || name.isBlank())
                ? institutionRepository.findAll()
                : institutionRepository.findByNameContaining(name);
    }

    @Transactional(readOnly = true)
    public Institution getById(Integer id) {
        return institutionRepository.findById(id)
                .orElseThrow(() -> ApiException.notFound("机构不存在"));
    }

    @Transactional
    public Institution create(InstitutionRequest req) {
        Institution inst = new Institution();
        apply(inst, req);
        return institutionRepository.save(inst);
    }

    @Transactional
    public Institution update(Integer id, InstitutionRequest req) {
        Institution inst = getById(id);
        apply(inst, req);
        return institutionRepository.save(inst);
    }

    @Transactional
    public void delete(Integer id) {
        if (!institutionRepository.existsById(id)) {
            throw ApiException.notFound("机构不存在");
        }
        institutionRepository.deleteById(id);
    }

    private void apply(Institution inst, InstitutionRequest req) {
        inst.setName(req.name());
        inst.setCountry(req.country());
        inst.setWebsite(req.website());
        inst.setDescription(req.description());
    }
}
