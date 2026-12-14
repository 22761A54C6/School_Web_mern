package com.schoolmanagement.backend.controller;

import com.schoolmanagement.backend.model.SchoolDocument;
import com.schoolmanagement.backend.model.UserDocument;
import com.schoolmanagement.backend.repository.SchoolRepository;
import com.schoolmanagement.backend.repository.SubjectRepository;
import com.schoolmanagement.backend.repository.UserRepository;
import com.schoolmanagement.backend.service.SchoolService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
public class ClassController {

    private final SchoolRepository schoolRepository;
    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;
    private final SchoolService schoolService;

    public ClassController(
            SchoolRepository schoolRepository,
            UserRepository userRepository,
            SubjectRepository subjectRepository,
            SchoolService schoolService
    ) {
        this.schoolRepository = schoolRepository;
        this.userRepository = userRepository;
        this.subjectRepository = subjectRepository;
        this.schoolService = schoolService;
    }

    @PostMapping("/SclassCreate")
    public ResponseEntity<?> sclassCreate(@RequestBody Map<String, Object> body) {
        String sclassName = SchoolService.firstNonBlank(body, "sclassName");
        String schoolRef = SchoolService.firstNonBlank(body, "adminID", "school", "schoolId");
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(schoolRef);
        if (optSchool.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "School not found"));
        }

        SchoolDocument school = optSchool.get();
        boolean exists = school.getClasses().stream().anyMatch(c -> sclassName != null && sclassName.equals(c.getSclassName()));
        if (exists) {
            return ResponseEntity.ok(Map.of("message", "Sorry this class name already exists"));
        }

        SchoolDocument.SchoolClassItem item = new SchoolDocument.SchoolClassItem(UUID.randomUUID().toString(), sclassName);
        school.getClasses().add(item);
        school.setUpdatedAt(Instant.now());
        schoolRepository.save(school);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("_id", item.getId());
        res.put("sclassName", item.getSclassName());
        res.put("school", school.getId());
        return ResponseEntity.ok(res);
    }

    @GetMapping("/SclassList/{id}")
    public ResponseEntity<?> sclassList(@PathVariable String id) {
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(id);
        if (optSchool.isEmpty() || optSchool.get().getClasses().isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No sclasses found"));
        }
        SchoolDocument school = optSchool.get();
        List<Map<String, Object>> list = school.getClasses().stream().map(c -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("_id", c.getId());
            m.put("sclassName", c.getSclassName());
            m.put("school", school.getId());
            return m;
        }).toList();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/Sclass/{id}")
    public ResponseEntity<?> getSclassDetail(@PathVariable String id) {
        Optional<SchoolDocument> optSchool = schoolRepository.findByClassId(id);
        if (optSchool.isPresent()) {
            SchoolDocument school = optSchool.get();
            Optional<SchoolDocument.SchoolClassItem> clsOpt = school.getClasses().stream()
                    .filter(c -> id.equals(c.getId()))
                    .findFirst();
            if (clsOpt.isPresent()) {
                SchoolDocument.SchoolClassItem cls = clsOpt.get();
                Map<String, Object> res = new LinkedHashMap<>();
                res.put("_id", cls.getId());
                res.put("sclassName", cls.getSclassName());
                res.put("school", schoolService.schoolSummary(school.getId()));
                return ResponseEntity.ok(res);
            }
        }
        return ResponseEntity.ok(Map.of("message", "No class found"));
    }

    @GetMapping("/Sclass/Students/{id}")
    public ResponseEntity<?> getSclassStudents(@PathVariable String id) {
        List<UserDocument> students = userRepository.findBySclassNameAndRole(id, "Student");
        if (students.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No students found"));
        }
        return ResponseEntity.ok(students);
    }

    @DeleteMapping("/Sclass/{id}")
    public ResponseEntity<?> deleteSclass(@PathVariable String id) {
        Optional<SchoolDocument> optSchool = schoolRepository.findByClassId(id);
        if (optSchool.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Class not found"));
        }
        SchoolDocument school = optSchool.get();
        Optional<SchoolDocument.SchoolClassItem> clsOpt = school.getClasses().stream()
                .filter(c -> id.equals(c.getId()))
                .findFirst();
        if (clsOpt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Class not found"));
        }
        SchoolDocument.SchoolClassItem targetClass = clsOpt.get();

        List<UserDocument> students = userRepository.findBySclassNameAndRole(id, "Student");
        List<UserDocument> teachers = userRepository.findByTeachSclassAndRole(id, "Teacher");
        Set<String> studentIds = new HashSet<>();
        students.forEach(s -> studentIds.add(s.getId()));
        Set<String> teacherIds = new HashSet<>();
        teachers.forEach(t -> teacherIds.add(t.getId()));

        userRepository.deleteAll(students);
        userRepository.deleteAll(teachers);
        subjectRepository.deleteBySclassName(id);

        school.getClasses().removeIf(c -> id.equals(c.getId()));
        school.getRoles().getStudents().removeIf(studentIds::contains);
        school.getRoles().getTeachers().removeIf(teacherIds::contains);
        school.setUpdatedAt(Instant.now());
        schoolRepository.save(school);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("_id", targetClass.getId());
        res.put("sclassName", targetClass.getSclassName());
        res.put("school", school.getId());
        return ResponseEntity.ok(res);
    }

    @DeleteMapping("/Sclasses/{id}")
    public ResponseEntity<?> deleteSclasses(@PathVariable String id) {
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(id);
        if (optSchool.isEmpty() || optSchool.get().getClasses().isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No classes found to delete"));
        }

        SchoolDocument school = optSchool.get();
        int deletedCount = school.getClasses().size();

        List<UserDocument> students = userRepository.findBySchoolAndRole(school.getId(), "Student");
        List<UserDocument> teachers = userRepository.findBySchoolAndRole(school.getId(), "Teacher");
        userRepository.deleteAll(students);
        userRepository.deleteAll(teachers);
        subjectRepository.deleteBySchool(school.getId());

        school.setClasses(new ArrayList<>());
        school.getRoles().setStudents(new ArrayList<>());
        school.getRoles().setTeachers(new ArrayList<>());
        school.setUpdatedAt(Instant.now());
        schoolRepository.save(school);

        return ResponseEntity.ok(Map.of("deletedCount", deletedCount));
    }
}
