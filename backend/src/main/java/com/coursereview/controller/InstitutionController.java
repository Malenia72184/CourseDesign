package com.coursereview.controller;

import com.coursereview.common.ApiResponse;
import com.coursereview.entity.Institution;
import com.coursereview.service.InstitutionService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/institutions")
public class InstitutionController {

    private final InstitutionService institutionService;

    public InstitutionController(InstitutionService institutionService) {
        this.institutionService = institutionService;
    }

    @GetMapping
    public ApiResponse<List<Institution>> list(@RequestParam(required = false) String name) {
        return ApiResponse.ok(institutionService.list(name));
    }

    @GetMapping("/{id}")
    public ApiResponse<Institution> detail(@PathVariable Integer id) {
        return ApiResponse.ok(institutionService.getById(id));
    }
}
