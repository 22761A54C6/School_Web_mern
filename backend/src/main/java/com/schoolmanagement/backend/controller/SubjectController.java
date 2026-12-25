package com.schoolmanagement.backend.controller;

import com.schoolmanagement.backend.model.SubjectDocument;
import com.schoolmanagement.backend.model.UserDocument;
import com.schoolmanagement.backend.repository.SubjectRepository;
import com.schoolmanagement.backend.repository.UserRepository;
import com.schoolmanagement.backend.service.SchoolService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
public class SubjectController {

    private final SubjectRepository subjectRepository;
    private final UserRepository userRepository;
    private final SchoolService schoolService;

    public SubjectController(
            SubjectRepository subjectRepository,
            UserRepository userRepository,
            SchoolService schoolService
    ) {
        this.subjectRepository = subjectRepository;
        this.userRepository = userRepository;
        this.schoolService = schoolService;
    }

    @PostMapping("/SubjectCreate")
    @SuppressWarnings("unchecked")
    public ResponseEntity<?> subjectCreate(@RequestBody Map<String, Object> body) {
        String schoolId = schoolService.resolveSchoolId(SchoolService.firstNonBlank(body, "adminID", "school", "schoolId"));
        String sclassName = SchoolService.firstNonBlank(body, "sclassName");
        List<Map<String, Object>> subjectsInput = (List<Map<String, Object>>) body.get("subjects");

        if (subjectsInput == null || subjectsInput.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }

        String firstSubCode = SchoolService.firstNonBlank(subjectsInput.get(0), "subCode");
        if (firstSubCode != null && subjectRepository.existsBySubCodeAndSchool(firstSubCode, schoolId)) {
            return ResponseEntity.ok(Map.of("message", "Sorry this subcode must be unique as it already exists"));
        }

        Instant now = Instant.now();
        List<SubjectDocument> toSave = new ArrayList<>();
        for (Map<String, Object> item : subjectsInput) {
            SubjectDocument doc = new SubjectDocument();
            doc.setSubName(SchoolService.firstNonBlank(item, "subName"));
            doc.setSubCode(SchoolService.firstNonBlank(item, "subCode"));
            doc.setSessions(SchoolService.firstNonBlank(item, "sessions"));
            doc.setSclassName(sclassName);
            doc.setSchool(schoolId);
            doc.setCreatedAt(now);
            doc.setUpdatedAt(now);
            toSave.add(doc);
        }

        return ResponseEntity.ok(subjectRepository.saveAll(toSave));
    }

    @GetMapping("/AllSubjects/{id}")
    public ResponseEntity<?> allSubjects(@PathVariable String id) {
        String schoolId = schoolService.resolveSchoolId(id);
        List<SubjectDocument> subjects = subjectRepository.findBySchool(schoolId);
        if (subjects.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No subjects found"));
        }

        List<Map<String, Object>> populated = subjects.stream().map(sub -> {
            Map<String, Object> m = toSubjectMap(sub);
            Map<String, Object> cls = schoolService.findClassSummary(sub.getSclassName());
            m.put("sclassName", cls != null ? cls : sub.getSclassName());
            return m;
        }).toList();

        return ResponseEntity.ok(populated);
    }

    @GetMapping("/ClassSubjects/{id}")
    public ResponseEntity<?> classSubjects(@PathVariable String id) {
        List<SubjectDocument> subjects = subjectRepository.findBySclassName(id);
        if (subjects.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No subjects found"));
        }
        return ResponseEntity.ok(subjects);
    }

    @GetMapping("/FreeSubjectList/{id}")
    public ResponseEntity<?> freeSubjectList(@PathVariable String id) {
        List<SubjectDocument> subjects = subjectRepository.findBySclassNameAndTeacherIsNull(id);
        if (subjects.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No subjects found"));
        }
        return ResponseEntity.ok(subjects);
    }

    @GetMapping("/Subject/{id}")
    public ResponseEntity<?> getSubjectDetail(@PathVariable String id) {
        Optional<SubjectDocument> opt = subjectRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No subject found"));
        }
        SubjectDocument sub = opt.get();
        Map<String, Object> m = toSubjectMap(sub);
        Map<String, Object> cls = schoolService.findClassSummary(sub.getSclassName());
        m.put("sclassName", cls != null ? cls : sub.getSclassName());
        if (sub.getTeacher() != null) {
            Map<String, Object> t = schoolService.userSummary(sub.getTeacher(), false);
            m.put("teacher", t != null ? t : sub.getTeacher());
        }
        return ResponseEntity.ok(m);
    }

    @DeleteMapping("/Subject/{id}")
    public ResponseEntity<?> deleteSubject(@PathVariable String id) {
        Optional<SubjectDocument> opt = subjectRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Subject not found"));
        }
        SubjectDocument deleted = opt.get();
        subjectRepository.deleteById(id);

        for (UserDocument u : userRepository.findAll()) {
            boolean changed = false;
            if ("Teacher".equals(u.getRole()) && id.equals(u.getTeachSubject())) {
                u.setTeachSubject(null);
                changed = true;
            }
            if ("Student".equals(u.getRole())) {
                if (u.ensureExamResult().removeIf(r -> id.equals(r.getSubName()))) changed = true;
                if (u.ensureAttendance().removeIf(a -> id.equals(a.getSubName()))) changed = true;
            }
            if (changed) {
                u.setUpdatedAt(Instant.now());
                userRepository.save(u);
            }
        }
        return ResponseEntity.ok(deleted);
    }

    @PostMapping("/Subjects/BulkDelete")
    public ResponseEntity<?> bulkDeleteSubjects(@RequestBody Map<String, Object> body) {
        String schoolRef = SchoolService.firstNonBlank(body, "adminID", "school", "schoolId");
        String schoolId = schoolRef != null ? schoolService.resolveSchoolId(schoolRef) : null;
        Object rawIds = body.get("subjectIds");
        if (!(rawIds instanceof List<?> idList) || idList.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Select at least one subject to delete"));
        }

        Set<String> targetIds = new HashSet<>();
        for (Object item : idList) {
            if (item != null) {
                String trimmed = String.valueOf(item).trim();
                if (!trimmed.isEmpty()) targetIds.add(trimmed);
            }
        }
        if (targetIds.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Select at least one subject to delete"));
        }

        List<SubjectDocument> matched = subjectRepository.findAllById(targetIds).stream()
                .filter(sub -> schoolId == null || schoolId.equals(sub.getSchool()))
                .toList();
        if (matched.isEmpty()) {
            return ResponseEntity.ok(Map.of("deletedCount", 0));
        }

        Set<String> deletedIds = new HashSet<>();
        matched.forEach(s -> deletedIds.add(s.getId()));
        subjectRepository.deleteAll(matched);
        clearTeachersAndStudentsForSubjects(deletedIds, schoolId, null);

        return ResponseEntity.ok(Map.of("deletedCount", matched.size()));
    }

    @DeleteMapping("/Subjects/{id}")
    public ResponseEntity<?> deleteSubjects(@PathVariable String id) {
        String schoolId = schoolService.resolveSchoolId(id);
        List<SubjectDocument> toDelete = subjectRepository.findBySchool(schoolId);
        Set<String> ids = new HashSet<>();
        toDelete.forEach(s -> ids.add(s.getId()));
        subjectRepository.deleteAll(toDelete);

        clearTeachersAndStudentsForSubjects(ids, schoolId, null);
        return ResponseEntity.ok(Map.of("deletedCount", toDelete.size()));
    }

    @DeleteMapping("/SubjectsClass/{id}")
    public ResponseEntity<?> deleteSubjectsByClass(@PathVariable String id) {
        List<SubjectDocument> toDelete = subjectRepository.findBySclassName(id);
        Set<String> ids = new HashSet<>();
        toDelete.forEach(s -> ids.add(s.getId()));
        subjectRepository.deleteAll(toDelete);

        clearTeachersAndStudentsForSubjects(ids, null, id);
        return ResponseEntity.ok(Map.of("deletedCount", toDelete.size()));
    }

    private void clearTeachersAndStudentsForSubjects(Set<String> subjectIds, String schoolId, String classId) {
        if (subjectIds.isEmpty()) return;
        for (UserDocument u : userRepository.findAll()) {
            boolean changed = false;
            if ("Teacher".equals(u.getRole()) && u.getTeachSubject() != null && subjectIds.contains(u.getTeachSubject())) {
                u.setTeachSubject(null);
                changed = true;
            }
            if ("Student".equals(u.getRole())
                    && (schoolId == null || schoolId.equals(u.getSchool()))
                    && (classId == null || classId.equals(u.getSclassName()))) {
                if (u.ensureExamResult().removeIf(r -> subjectIds.contains(r.getSubName()))) changed = true;
                if (u.ensureAttendance().removeIf(a -> subjectIds.contains(a.getSubName()))) changed = true;
            }
            if (changed) {
                u.setUpdatedAt(Instant.now());
                userRepository.save(u);
            }
        }
    }

    private Map<String, Object> toSubjectMap(SubjectDocument sub) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("_id", sub.getId());
        m.put("subName", sub.getSubName());
        m.put("subCode", sub.getSubCode());
        m.put("sessions", sub.getSessions());
        m.put("school", sub.getSchool());
        if (sub.getTeacher() != null) m.put("teacher", sub.getTeacher());
        m.put("createdAt", sub.getCreatedAt());
        m.put("updatedAt", sub.getUpdatedAt());
        return m;
    }
}
