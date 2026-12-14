package com.schoolmanagement.backend.controller;

import com.schoolmanagement.backend.model.SchoolDocument;
import com.schoolmanagement.backend.model.UserDocument;
import com.schoolmanagement.backend.repository.SchoolRepository;
import com.schoolmanagement.backend.repository.UserRepository;
import com.schoolmanagement.backend.security.JwtService;
import com.schoolmanagement.backend.service.SchoolService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
public class AdminController {

    private final UserRepository userRepository;
    private final SchoolRepository schoolRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AdminController(
            UserRepository userRepository,
            SchoolRepository schoolRepository,
            BCryptPasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.schoolRepository = schoolRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/AdminReg")
    public ResponseEntity<?> adminRegister(@RequestBody Map<String, Object> body) {
        String name = SchoolService.firstNonBlank(body, "name");
        String email = SchoolService.firstNonBlank(body, "email");
        String password = SchoolService.firstNonBlank(body, "password");
        String schoolName = SchoolService.firstNonBlank(body, "schoolName");

        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.ok(Map.of("message", "Email already exists"));
        }
        if (userRepository.findBySchoolNameAndRole(schoolName, "Admin").isPresent()
                || schoolRepository.findBySchoolName(schoolName).isPresent()) {
            return ResponseEntity.ok(Map.of("message", "School name already exists"));
        }

        String schoolUuid = UUID.randomUUID().toString();
        Instant now = Instant.now();

        UserDocument admin = new UserDocument();
        admin.setName(name);
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(password));
        admin.setRole("Admin");
        admin.setSchoolName(schoolName);
        admin.setSchoolId(schoolUuid);
        admin.setSchool(schoolUuid);
        admin.setApprovalStatus("Pending");
        admin.setCreatedAt(now);
        admin.setUpdatedAt(now);

        UserDocument savedAdmin = userRepository.save(admin);

        try {
            SchoolDocument school = new SchoolDocument();
            school.setId(schoolUuid);
            school.setSchoolId(schoolUuid);
            school.setSchoolName(schoolName);
            school.setAdminId(savedAdmin.getId());
            school.getRoles().setAdmins(List.of(savedAdmin.getId()));
            school.setCreatedAt(now);
            school.setUpdatedAt(now);
            schoolRepository.save(school);
        } catch (Exception ex) {
            userRepository.deleteById(savedAdmin.getId());
            throw ex;
        }

        return ResponseEntity.ok(Map.of(
                "pendingApproval", true,
                "approvalStatus", "Pending",
                "schoolName", schoolName,
                "email", email,
                "message", "Registration submitted! Waiting for SuperAdmin approval before you can sign in."
        ));
    }

    @PostMapping("/AdminLogin")
    public ResponseEntity<?> adminLogin(@RequestBody Map<String, Object> body) {
        String email = SchoolService.firstNonBlank(body, "email");
        String password = SchoolService.firstNonBlank(body, "password");
        String selectedSchool = SchoolService.firstNonBlank(body, "schoolId", "school");

        if (email == null || password == null) {
            return ResponseEntity.ok(Map.of("message", "Email and password are required"));
        }

        Optional<UserDocument> optAdmin = userRepository.findByEmailAndRole(email, "Admin");
        if (optAdmin.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "User not found"));
        }

        UserDocument admin = optAdmin.get();
        if (selectedSchool != null
                && !selectedSchool.equals(admin.getSchool())
                && !selectedSchool.equals(admin.getSchoolId())) {
            return ResponseEntity.ok(Map.of("message", "Admin does not belong to the selected school"));
        }

        String stored = admin.getPassword();
        boolean matches = stored != null && (stored.startsWith("$2")
                ? passwordEncoder.matches(password, stored)
                : password.equals(stored));

        if (!matches) {
            return ResponseEntity.ok(Map.of("message", "Invalid password"));
        }

        String status = admin.getApprovalStatus();
        if ("Pending".equalsIgnoreCase(status)) {
            return ResponseEntity.ok(Map.of("message", "Your registration is pending SuperAdmin approval."));
        }
        if ("Rejected".equalsIgnoreCase(status)) {
            String reason = admin.getRejectionReason();
            return ResponseEntity.ok(Map.of(
                    "message",
                    reason != null && !reason.isBlank()
                            ? "Registration rejected: " + reason
                            : "Your registration was rejected by SuperAdmin."
            ));
        }

        admin.setToken(jwtService.generateToken(admin));
        return ResponseEntity.ok(admin);
    }

    @GetMapping("/Admin/{id}")
    public ResponseEntity<?> getAdminDetail(@PathVariable String id) {
        return userRepository.findById(id)
                .filter(u -> "Admin".equals(u.getRole()))
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.ok(Map.of("message", "No admin found")));
    }
}
