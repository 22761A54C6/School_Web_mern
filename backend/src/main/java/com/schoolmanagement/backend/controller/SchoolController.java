package com.schoolmanagement.backend.controller;

import com.schoolmanagement.backend.model.SchoolDocument;
import com.schoolmanagement.backend.repository.SchoolRepository;
import com.schoolmanagement.backend.service.SchoolService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
public class SchoolController {

    private final SchoolRepository schoolRepository;
    private final SchoolService schoolService;

    public SchoolController(SchoolRepository schoolRepository, SchoolService schoolService) {
        this.schoolRepository = schoolRepository;
        this.schoolService = schoolService;
    }

    @GetMapping("/Schools")
    public ResponseEntity<?> schoolList() {
        List<SchoolDocument> schools = schoolRepository.findAll();
        if (schools.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No schools found"));
        }
        return ResponseEntity.ok(schools.stream().map(schoolService::toPopulatedSchool).toList());
    }

    @GetMapping("/School/{id}")
    public ResponseEntity<?> getSchoolDetail(@PathVariable String id) {
        return schoolService.resolveSchool(id)
                .<ResponseEntity<?>>map(s -> ResponseEntity.ok(schoolService.toPopulatedSchool(s)))
                .orElseGet(() -> ResponseEntity.ok(Map.of("message", "No school found")));
    }
}
