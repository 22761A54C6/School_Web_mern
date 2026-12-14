package com.schoolmanagement.backend.controller;

import com.schoolmanagement.backend.model.ComplainDocument;
import com.schoolmanagement.backend.model.SchoolDocument;
import com.schoolmanagement.backend.model.UserDocument;
import com.schoolmanagement.backend.repository.ComplainRepository;
import com.schoolmanagement.backend.repository.UserRepository;
import com.schoolmanagement.backend.service.SchoolService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
public class ComplainController {

    private final ComplainRepository complainRepository;
    private final UserRepository userRepository;
    private final SchoolService schoolService;

    public ComplainController(
            ComplainRepository complainRepository,
            UserRepository userRepository,
            SchoolService schoolService
    ) {
        this.complainRepository = complainRepository;
        this.userRepository = userRepository;
        this.schoolService = schoolService;
    }

    @PostMapping("/ComplainCreate")
    public ResponseEntity<?> complainCreate(@RequestBody Map<String, Object> body) {
        String userId = SchoolService.firstNonBlank(body, "user");
        Optional<UserDocument> optUser = userId != null ? userRepository.findById(userId) : Optional.empty();
        if (optUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "User not found"));
        }

        UserDocument userDoc = optUser.get();
        String schoolIdentifier = firstPresent(
                userDoc.getSchool(),
                userDoc.getSchoolId(),
                userDoc.getId(),
                SchoolService.firstNonBlank(body, "school", "adminID", "schoolId")
        );
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(schoolIdentifier);
        if (optSchool.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Related school not found for user"));
        }

        SchoolDocument school = optSchool.get();
        ComplainDocument complain = new ComplainDocument();
        complain.setUser(userDoc.getId());
        complain.setDate(SchoolService.parseInstant(body.get("date")));
        complain.setComplaint(SchoolService.firstNonBlank(body, "complaint"));
        complain.setSchool(school.getId());
        complain.setSchoolId(school.getSchoolId());
        complain.setCreatedAt(Instant.now());
        complain.setUpdatedAt(Instant.now());

        return ResponseEntity.ok(complainRepository.save(complain));
    }

    @GetMapping("/ComplainList/{id}")
    public ResponseEntity<?> complainList(@PathVariable String id) {
        String schoolId = schoolService.resolveSchoolId(id);
        List<ComplainDocument> complains = complainRepository.findBySchool(schoolId);
        if (complains.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No complains found"));
        }

        List<Map<String, Object>> result = complains.stream().map(c -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("_id", c.getId());
            Map<String, Object> usr = schoolService.userSummary(c.getUser(), true);
            m.put("user", usr != null ? usr : c.getUser());
            m.put("date", c.getDate());
            m.put("complaint", c.getComplaint());
            Map<String, Object> sch = schoolService.schoolSummary(c.getSchool());
            m.put("school", sch != null ? sch : c.getSchool());
            m.put("schoolId", c.getSchoolId());
            m.put("createdAt", c.getCreatedAt());
            m.put("updatedAt", c.getUpdatedAt());
            return m;
        }).toList();

        return ResponseEntity.ok(result);
    }

    private static String firstPresent(String... candidates) {
        for (String c : candidates) {
            if (c != null && !c.isBlank()) return c;
        }
        return null;
    }
}
