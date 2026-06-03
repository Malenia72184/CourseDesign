package com.coursereview.repository;

import com.coursereview.entity.Institution;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InstitutionRepository extends JpaRepository<Institution, Integer> {
    List<Institution> findByNameContaining(String name);
}
