package com.schoolmanagement.backend.controller;

import com.schoolmanagement.backend.model.SchoolDocument;
import com.schoolmanagement.backend.model.UserDocument;
import com.schoolmanagement.backend.repository.SchoolRepository;
import com.schoolmanagement.backend.repository.SubjectRepository;
import com.schoolmanagement.backend.repository.UserRepository;
import com.schoolmanagement.backend.security.JwtService;
import com.schoolmanagement.backend.service.SchoolService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.*;

@RestController
public class TeacherController {

    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;
    private final SchoolRepository schoolRepository;
    private final SchoolService schoolService;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public TeacherController(
            UserRepository userRepository,
            SubjectRepository subjectRepository,
            SchoolRepository schoolRepository,
            SchoolService schoolService,
            BCryptPasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.subjectRepository = subjectRepository;
        this.schoolRepository = schoolRepository;
        this.schoolService = schoolService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/TeacherReg")
    public ResponseEntity<?> teacherRegister(@RequestBody Map<String, Object> body) {
        String name = SchoolService.firstNonBlank(body, "name");
        String email = SchoolService.firstNonBlank(body, "email");
        String mobileNumber = SchoolService.firstNonBlank(body, "mobileNumber", "mobile");
        String password = SchoolService.firstNonBlank(body, "password");
        String schoolRef = SchoolService.firstNonBlank(body, "school", "adminID", "schoolId");
        String teachSubject = SchoolService.firstNonBlank(body, "teachSubject");
        String teachSclass = SchoolService.firstNonBlank(body, "teachSclass");

        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(schoolRef);
        if (optSchool.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "School not found"));
        }
        if (email == null || email.isBlank()) {
            return ResponseEntity.ok(Map.of("message", "Email address is required"));
        }
        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.ok(Map.of("message", "Email already exists"));
        }
        SchoolDocument school = optSchool.get();

        List<UserDocument.SubjectAssignmentItem> assignments = new ArrayList<>();
        Object rawAssignments = body.get("subjectAssignments");
        if (rawAssignments instanceof List<?> list) {
            for (Object o : list) {
                if (!(o instanceof Map<?, ?> map)) continue;
                @SuppressWarnings("unchecked")
                Map<String, Object> m = (Map<String, Object>) map;
                String subjName = SchoolService.firstNonBlank(m, "subjectName", "subject");
                String subjId = SchoolService.firstNonBlank(m, "subjectId");
                String gradeName = SchoolService.firstNonBlank(m, "gradeName", "className");
                String classId = SchoolService.firstNonBlank(m, "classId");
                String secLabel = SchoolService.firstNonBlank(m, "sectionLabel", "section");
                if (subjName == null && subjId == null && gradeName == null && classId == null) continue;
                UserDocument.SubjectAssignmentItem item = new UserDocument.SubjectAssignmentItem();
                item.setSubjectName(subjName);
                item.setSubjectId(subjId);
                item.setGradeName(gradeName);
                item.setClassId(classId);
                item.setSectionLabel(secLabel);
                assignments.add(item);

                if (teachSclass == null && classId != null) {
                    teachSclass = classId;
                }
                if (teachSubject == null && subjId != null) {
                    teachSubject = subjId;
                }
            }
        }

        Instant now = Instant.now();

        UserDocument teacher = new UserDocument();
        teacher.setName(name);
        teacher.setEmail(email);
        teacher.setMobileNumber(mobileNumber);
        teacher.setPassword(passwordEncoder.encode(password));
        teacher.setRole("Teacher");
        teacher.setSchool(school.getId());
        teacher.setSchoolId(school.getSchoolId());
        teacher.setTeachSubject(teachSubject);
        teacher.setTeachSclass(teachSclass);
        if (!assignments.isEmpty()) {
            teacher.setAssignedSubjects(assignments);
        }
        teacher.setAttendance(new ArrayList<>());
        teacher.setCreatedAt(now);
        teacher.setUpdatedAt(now);

        UserDocument saved = userRepository.save(teacher);

        if (!school.getRoles().getTeachers().contains(saved.getId())) {
            school.getRoles().getTeachers().add(saved.getId());
            school.setUpdatedAt(now);
            schoolRepository.save(school);
        }

        Set<String> subjectIdsToLink = new LinkedHashSet<>();
        if (teachSubject != null) subjectIdsToLink.add(teachSubject);
        for (UserDocument.SubjectAssignmentItem item : assignments) {
            if (item.getSubjectId() != null) subjectIdsToLink.add(item.getSubjectId());
        }
        for (String subId : subjectIdsToLink) {
            subjectRepository.findById(subId).ifPresent(sub -> {
                sub.setTeacher(saved.getId());
                sub.setUpdatedAt(now);
                subjectRepository.save(sub);
            });
        }

        return ResponseEntity.ok(saved);
    }

    @PostMapping("/TeacherLogin")
    public ResponseEntity<?> teacherLogin(@RequestBody Map<String, Object> body) {
        String email = SchoolService.firstNonBlank(body, "email");
        String password = SchoolService.firstNonBlank(body, "password");
        String selectedSchool = SchoolService.firstNonBlank(body, "schoolId", "school");

        Optional<UserDocument> optTeacher = email != null ? userRepository.findByEmailAndRole(email, "Teacher") : Optional.empty();
        if (optTeacher.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Teacher not found"));
        }

        UserDocument teacher = optTeacher.get();
        if (selectedSchool != null
                && !selectedSchool.equals(teacher.getSchool())
                && !selectedSchool.equals(teacher.getSchoolId())) {
            return ResponseEntity.ok(Map.of("message", "Teacher does not belong to the selected school"));
        }

        if (password == null || teacher.getPassword() == null || !passwordEncoder.matches(password, teacher.getPassword())) {
            return ResponseEntity.ok(Map.of("message", "Invalid password"));
        }

        Map<String, Object> response = new LinkedHashMap<>(schoolService.toPopulatedTeacher(teacher));
        response.put("token", jwtService.generateToken(teacher));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/Teachers/{id}")
    public ResponseEntity<?> getTeachers(@PathVariable String id) {
        String schoolId = schoolService.resolveSchoolId(id);
        List<UserDocument> teachers = userRepository.findBySchoolAndRole(schoolId, "Teacher");
        if (teachers.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No teachers found"));
        }
        return ResponseEntity.ok(teachers.stream().map(schoolService::toPopulatedTeacher).toList());
    }

    @GetMapping("/Teacher/{id}")
    public ResponseEntity<?> getTeacherDetail(@PathVariable String id) {
        return userRepository.findById(id)
                .filter(u -> "Teacher".equals(u.getRole()))
                .<ResponseEntity<?>>map(t -> ResponseEntity.ok(schoolService.toPopulatedTeacher(t)))
                .orElseGet(() -> ResponseEntity.ok(Map.of("message", "No teacher found")));
    }

    @PutMapping("/TeacherSubject")
    public ResponseEntity<?> updateTeacherSubject(@RequestBody Map<String, Object> body) {
        String teacherId = SchoolService.firstNonBlank(body, "teacherId");
        String teachSubject = SchoolService.firstNonBlank(body, "teachSubject");

        Optional<UserDocument> opt = teacherId != null ? userRepository.findById(teacherId) : Optional.empty();
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Teacher not found"));
        }
        UserDocument teacher = opt.get();
        teacher.setTeachSubject(teachSubject);
        teacher.setUpdatedAt(Instant.now());
        UserDocument saved = userRepository.save(teacher);

        if (teachSubject != null) {
            subjectRepository.findById(teachSubject).ifPresent(sub -> {
                sub.setTeacher(saved.getId());
                sub.setUpdatedAt(Instant.now());
                subjectRepository.save(sub);
            });
        }

        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/Teacher/{id}")
    public ResponseEntity<?> deleteTeacher(@PathVariable String id) {
        Optional<UserDocument> opt = userRepository.findById(id).filter(u -> "Teacher".equals(u.getRole()));
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Teacher not found"));
        }
        UserDocument deleted = opt.get();
        userRepository.deleteById(id);

        subjectRepository.findAll().stream()
                .filter(sub -> id.equals(sub.getTeacher()))
                .forEach(sub -> {
                    sub.setTeacher(null);
                    sub.setUpdatedAt(Instant.now());
                    subjectRepository.save(sub);
                });

        if (deleted.getSchool() != null) {
            schoolRepository.findById(deleted.getSchool()).ifPresent(sch -> {
                sch.getRoles().getTeachers().removeIf(id::equals);
                sch.setUpdatedAt(Instant.now());
                schoolRepository.save(sch);
            });
        }
        return ResponseEntity.ok(deleted);
    }

    @DeleteMapping("/Teachers/{id}")
    public ResponseEntity<?> deleteTeachers(@PathVariable String id) {
        String schoolId = schoolService.resolveSchoolId(id);
        List<UserDocument> teachers = userRepository.findBySchoolAndRole(schoolId, "Teacher");
        if (teachers.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No teachers found to delete"));
        }
        Set<String> ids = new HashSet<>();
        teachers.forEach(t -> ids.add(t.getId()));
        userRepository.deleteAll(teachers);

        subjectRepository.findBySchool(schoolId).stream()
                .filter(sub -> sub.getTeacher() != null && ids.contains(sub.getTeacher()))
                .forEach(sub -> {
                    sub.setTeacher(null);
                    sub.setUpdatedAt(Instant.now());
                    subjectRepository.save(sub);
                });

        schoolRepository.findById(schoolId).ifPresent(sch -> {
            sch.getRoles().getTeachers().removeIf(ids::contains);
            sch.setUpdatedAt(Instant.now());
            schoolRepository.save(sch);
        });
        return ResponseEntity.ok(Map.of("deletedCount", teachers.size()));
    }

    @DeleteMapping("/TeachersClass/{id}")
    public ResponseEntity<?> deleteTeachersByClass(@PathVariable String id) {
        List<UserDocument> teachers = userRepository.findByTeachSclassAndRole(id, "Teacher");
        if (teachers.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No teachers found to delete"));
        }
        Set<String> ids = new HashSet<>();
        Set<String> schoolIds = new HashSet<>();
        for (UserDocument t : teachers) {
            ids.add(t.getId());
            if (t.getSchool() != null) schoolIds.add(t.getSchool());
        }
        userRepository.deleteAll(teachers);

        subjectRepository.findBySclassName(id).stream()
                .filter(sub -> sub.getTeacher() != null && ids.contains(sub.getTeacher()))
                .forEach(sub -> {
                    sub.setTeacher(null);
                    sub.setUpdatedAt(Instant.now());
                    subjectRepository.save(sub);
                });

        for (String schoolId : schoolIds) {
            schoolRepository.findById(schoolId).ifPresent(sch -> {
                sch.getRoles().getTeachers().removeIf(ids::contains);
                sch.setUpdatedAt(Instant.now());
                schoolRepository.save(sch);
            });
        }
        return ResponseEntity.ok(Map.of("deletedCount", teachers.size()));
    }

    @PostMapping("/TeacherAttendance/{id}")
    public ResponseEntity<?> teacherAttendance(@PathVariable String id, @RequestBody Map<String, Object> body) {
        String status = SchoolService.firstNonBlank(body, "status");
        Instant date = SchoolService.parseInstant(body.get("date"));
        LocalDate targetDay = date.atZone(ZoneOffset.UTC).toLocalDate();

        Optional<UserDocument> opt = userRepository.findById(id).filter(u -> "Teacher".equals(u.getRole()));
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Teacher not found"));
        }

        UserDocument teacher = opt.get();
        List<UserDocument.AttendanceItem> attList = teacher.ensureAttendance();
        Optional<UserDocument.AttendanceItem> existing = attList.stream()
                .filter(a -> a.getDate() != null && a.getDate().atZone(ZoneOffset.UTC).toLocalDate().equals(targetDay))
                .findFirst();

        if (existing.isPresent()) {
            existing.get().setStatus(status);
        } else {
            UserDocument.AttendanceItem item = new UserDocument.AttendanceItem();
            item.setDate(date);
            item.setStatus(status);
            attList.add(item);
        }
        teacher.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(userRepository.save(teacher));
    }
}
