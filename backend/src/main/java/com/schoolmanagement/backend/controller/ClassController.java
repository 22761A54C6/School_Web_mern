package com.schoolmanagement.backend.controller;

import com.schoolmanagement.backend.model.SchoolDocument;
import com.schoolmanagement.backend.model.SubjectDocument;
import com.schoolmanagement.backend.model.UserDocument;
import com.schoolmanagement.backend.repository.FeeInvoiceRepository;
import com.schoolmanagement.backend.repository.SchoolRepository;
import com.schoolmanagement.backend.repository.StudentRecordRepository;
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
    private final FeeInvoiceRepository feeInvoiceRepository;
    private final StudentRecordRepository studentRecordRepository;
    private final SchoolService schoolService;

    public ClassController(
            SchoolRepository schoolRepository,
            UserRepository userRepository,
            SubjectRepository subjectRepository,
            FeeInvoiceRepository feeInvoiceRepository,
            StudentRecordRepository studentRecordRepository,
            SchoolService schoolService
    ) {
        this.schoolRepository = schoolRepository;
        this.userRepository = userRepository;
        this.subjectRepository = subjectRepository;
        this.feeInvoiceRepository = feeInvoiceRepository;
        this.studentRecordRepository = studentRecordRepository;
        this.schoolService = schoolService;
    }

    @PostMapping("/SclassCreate")
    public ResponseEntity<?> sclassCreate(@RequestBody Map<String, Object> body) {
        String schoolRef = SchoolService.firstNonBlank(body, "adminID", "school", "schoolId");
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(schoolRef);
        if (optSchool.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "School not found"));
        }

        SchoolDocument school = optSchool.get();
        Object batchObj = body.get("sclassNames");
        if (batchObj instanceof List<?> rawList) {
            List<String> requested = rawList.stream()
                    .map(v -> v == null ? "" : String.valueOf(v).trim())
                    .filter(s -> !s.isEmpty())
                    .distinct()
                    .toList();
            if (requested.isEmpty()) {
                return ResponseEntity.ok(Map.of("message", "Enter at least one class name"));
            }

            List<Map<String, Object>> created = new ArrayList<>();
            List<String> skipped = new ArrayList<>();
            for (String name : requested) {
                boolean exists = school.getClasses().stream()
                        .anyMatch(c -> c.getSclassName() != null && c.getSclassName().equalsIgnoreCase(name));
                if (exists) {
                    skipped.add(name);
                    continue;
                }
                SchoolDocument.SchoolClassItem item = new SchoolDocument.SchoolClassItem(UUID.randomUUID().toString(), name);
                school.getClasses().add(item);
                created.add(toClassPayload(item, school.getId()));
            }

            if (created.isEmpty()) {
                return ResponseEntity.ok(Map.of("message", "Selected classes already exist"));
            }

            school.setUpdatedAt(Instant.now());
            schoolRepository.save(school);

            Map<String, Object> res = new LinkedHashMap<>();
            res.put("created", created);
            res.put("skipped", skipped);
            return ResponseEntity.ok(res);
        }

        String sclassName = SchoolService.firstNonBlank(body, "sclassName");
        if (sclassName == null) {
            return ResponseEntity.ok(Map.of("message", "Class name is required"));
        }
        boolean exists = school.getClasses().stream()
                .anyMatch(c -> c.getSclassName() != null && c.getSclassName().equalsIgnoreCase(sclassName));
        if (exists) {
            return ResponseEntity.ok(Map.of("message", "Sorry this class name already exists"));
        }

        SchoolDocument.SchoolClassItem item = new SchoolDocument.SchoolClassItem(UUID.randomUUID().toString(), sclassName);
        school.getClasses().add(item);
        school.setUpdatedAt(Instant.now());
        schoolRepository.save(school);

        return ResponseEntity.ok(toClassPayload(item, school.getId()));
    }

    @PostMapping("/SclassSetup")
    public ResponseEntity<?> setupClassWorkflow(@RequestBody Map<String, Object> body) {
        String schoolRef = SchoolService.firstNonBlank(body, "adminID", "school", "schoolId");
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(schoolRef);
        if (optSchool.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "School not found"));
        }

        String className = SchoolService.firstNonBlank(body, "className", "sclassName");
        if (className == null) {
            return ResponseEntity.ok(Map.of("message", "Class name is required"));
        }
        String academicYear = SchoolService.firstNonBlank(body, "academicYear");
        String medium = SchoolService.firstNonBlank(body, "medium");

        List<SchoolDocument.SubjectAllocationItem> subjectAllocations = parseSubjectAllocations(body.get("subjects"));
        List<SchoolDocument.FeeRuleItem> feeStructure = parseFeeRules(body.get("feeStructure"));
        List<SchoolDocument.OtherStaffItem> otherStaff = parseOtherStaff(body.get("otherStaff"));

        List<Map<String, Object>> sectionRows = new ArrayList<>();
        if (body.get("sections") instanceof List<?> rawSecs) {
            for (Object o : rawSecs) {
                if (o instanceof Map<?, ?> secMap) {
                    @SuppressWarnings("unchecked")
                    Map<String, Object> casted = (Map<String, Object>) secMap;
                    String secCode = SchoolService.firstNonBlank(casted, "section");
                    if (secCode != null) {
                        sectionRows.add(casted);
                    }
                }
            }
        }

        SchoolDocument school = optSchool.get();
        Instant now = Instant.now();
        List<SchoolDocument.SchoolClassItem> createdItems = new ArrayList<>();
        List<String> skipped = new ArrayList<>();

        if (sectionRows.isEmpty()) {
            boolean exists = school.getClasses().stream()
                    .anyMatch(c -> c.getSclassName() != null && c.getSclassName().equalsIgnoreCase(className));
            if (exists) {
                return ResponseEntity.ok(Map.of("message", "Class '" + className + "' already exists"));
            }
            SchoolDocument.SchoolClassItem item = new SchoolDocument.SchoolClassItem(UUID.randomUUID().toString(), className);
            item.setGradeName(className);
            item.setAcademicYear(academicYear);
            item.setMedium(medium);
            item.setSubjectAllocations(subjectAllocations);
            item.setFeeStructure(feeStructure);
            item.setOtherStaff(otherStaff);
            school.getClasses().add(item);
            createdItems.add(item);
        } else {
            for (Map<String, Object> row : sectionRows) {
                String secCode = SchoolService.firstNonBlank(row, "section").toUpperCase(Locale.ROOT);
                String fullName = formatClassAndSection(className, secCode);
                boolean exists = school.getClasses().stream()
                        .anyMatch(c -> c.getSclassName() != null && c.getSclassName().equalsIgnoreCase(fullName));
                if (exists) {
                    skipped.add(fullName);
                    continue;
                }
                SchoolDocument.SchoolClassItem item = new SchoolDocument.SchoolClassItem(UUID.randomUUID().toString(), fullName);
                item.setGradeName(className);
                item.setSection(secCode);
                item.setAcademicYear(academicYear);
                item.setMedium(medium);
                item.setCapacity(SchoolService.firstNonBlank(row, "capacity"));
                item.setRoom(SchoolService.firstNonBlank(row, "room"));
                item.setClassTeacher(SchoolService.firstNonBlank(row, "classTeacher"));
                item.setSubjectAllocations(subjectAllocations);
                item.setFeeStructure(feeStructure);
                item.setOtherStaff(otherStaff);
                school.getClasses().add(item);
                createdItems.add(item);
            }
            if (createdItems.isEmpty()) {
                return ResponseEntity.ok(Map.of("message", "All listed sections already exist for " + className));
            }
        }

        school.setUpdatedAt(now);
        schoolRepository.save(school);

        int subjectsCreated = syncSubjectsForCreatedClasses(school.getId(), createdItems, subjectAllocations, now);

        List<Map<String, Object>> createdPayloads = createdItems.stream()
                .map(it -> toClassPayload(it, school.getId()))
                .toList();

        return ResponseEntity.ok(Map.of(
                "created", createdPayloads,
                "skipped", skipped,
                "subjectsCreated", subjectsCreated
        ));
    }

    @GetMapping("/SclassList/{id}")
    public ResponseEntity<?> sclassList(@PathVariable String id) {
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(id);
        if (optSchool.isEmpty() || optSchool.get().getClasses().isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No sclasses found"));
        }
        SchoolDocument school = optSchool.get();
        List<Map<String, Object>> list = school.getClasses().stream()
                .map(c -> toClassPayload(c, school.getId()))
                .toList();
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

    @PutMapping("/Sclass/{id}")
    public ResponseEntity<?> updateSclass(@PathVariable String id, @RequestBody Map<String, Object> body) {
        Optional<SchoolDocument> optSchool = schoolRepository.findByClassId(id);
        if (optSchool.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Class not found"));
        }

        SchoolDocument school = optSchool.get();
        Optional<SchoolDocument.SchoolClassItem> clsOpt = school.getClasses().stream()
                .filter(c -> id.equals(c.getId()))
                .findFirst();
        if (clsOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Class not found"));
        }

        SchoolDocument.SchoolClassItem target = clsOpt.get();
        String nextName = SchoolService.firstNonBlank(body, "sclassName");

        if (nextName != null && !nextName.equalsIgnoreCase(target.getSclassName())) {
            boolean duplicate = school.getClasses().stream()
                    .anyMatch(c -> !id.equals(c.getId())
                            && c.getSclassName() != null
                            && c.getSclassName().equalsIgnoreCase(nextName));
            if (duplicate) {
                return ResponseEntity.ok(Map.of("message", "Another class already uses this name"));
            }
            target.setSclassName(nextName);
        }

        String gradeName = SchoolService.firstNonBlank(body, "gradeName");
        if (gradeName != null) target.setGradeName(gradeName);
        String section = SchoolService.firstNonBlank(body, "section");
        if (section != null) target.setSection(section.toUpperCase(Locale.ROOT));
        String academicYear = SchoolService.firstNonBlank(body, "academicYear");
        if (academicYear != null) target.setAcademicYear(academicYear);
        String medium = SchoolService.firstNonBlank(body, "medium");
        if (medium != null) target.setMedium(medium);
        if (body.containsKey("capacity")) {
            String capacity = SchoolService.firstNonBlank(body, "capacity");
            target.setCapacity(capacity != null ? capacity : "");
        }
        if (body.containsKey("room")) {
            String room = SchoolService.firstNonBlank(body, "room");
            target.setRoom(room != null ? room : "");
        }
        if (body.containsKey("classTeacher")) {
            String classTeacher = SchoolService.firstNonBlank(body, "classTeacher");
            target.setClassTeacher(classTeacher != null ? classTeacher : "");
        }

        if (body.containsKey("subjects")) {
            target.setSubjectAllocations(parseSubjectAllocations(body.get("subjects")));
        }
        if (body.containsKey("feeStructure")) {
            target.setFeeStructure(parseFeeRules(body.get("feeStructure")));
        }
        if (body.containsKey("otherStaff")) {
            target.setOtherStaff(parseOtherStaff(body.get("otherStaff")));
        }

        Instant now = Instant.now();
        school.setUpdatedAt(now);
        schoolRepository.save(school);

        if (body.containsKey("subjects")) {
            syncSubjectsForCreatedClasses(school.getId(), List.of(target), target.getSubjectAllocations(), now);
        }

        return ResponseEntity.ok(toClassPayload(target, school.getId()));
    }

    private Map<String, Object> toClassPayload(SchoolDocument.SchoolClassItem item, String schoolId) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("_id", item.getId());
        m.put("sclassName", item.getSclassName());
        m.put("gradeName", item.getGradeName());
        m.put("section", item.getSection());
        m.put("academicYear", item.getAcademicYear());
        m.put("medium", item.getMedium());
        m.put("capacity", item.getCapacity());
        m.put("room", item.getRoom());
        m.put("classTeacher", item.getClassTeacher());
        m.put("subjectAllocations", item.getSubjectAllocations());
        m.put("feeStructure", item.getFeeStructure());
        m.put("otherStaff", item.getOtherStaff());
        m.put("school", schoolId);
        return m;
    }

    private String formatClassAndSection(String className, String sec) {
        String trimmed = className.trim();
        if (trimmed.matches("^\\d+$")) {
            return trimmed + sec;
        }
        return trimmed + " - " + sec;
    }

    private int syncSubjectsForCreatedClasses(
            String schoolId,
            List<SchoolDocument.SchoolClassItem> createdItems,
            List<SchoolDocument.SubjectAllocationItem> allocations,
            Instant now
    ) {
        if (allocations == null || allocations.isEmpty()) return 0;
        List<SubjectDocument> toSave = new ArrayList<>();
        for (SchoolDocument.SubjectAllocationItem alloc : allocations) {
            if (alloc.getSubject() == null || alloc.getSubject().isBlank()) continue;
            Set<String> targetSections = new HashSet<>();
            if (alloc.getSections() != null && !alloc.getSections().isBlank()) {
                for (String token : alloc.getSections().split(",")) {
                    String t = token.trim().toUpperCase(Locale.ROOT);
                    if (!t.isEmpty()) targetSections.add(t);
                }
            }
            for (SchoolDocument.SchoolClassItem cls : createdItems) {
                if (!targetSections.isEmpty() && cls.getSection() != null
                        && !targetSections.contains(cls.getSection().toUpperCase(Locale.ROOT))) {
                    continue;
                }
                boolean alreadyExists = subjectRepository.findBySclassName(cls.getId()).stream()
                        .anyMatch(s -> s.getSubName() != null && s.getSubName().equalsIgnoreCase(alloc.getSubject()));
                if (alreadyExists) continue;

                SubjectDocument sub = new SubjectDocument();
                sub.setSubName(alloc.getSubject().trim());
                String prefix = alloc.getSubject().replaceAll("[^A-Za-z0-9]", "").toUpperCase(Locale.ROOT);
                prefix = prefix.substring(0, Math.min(4, prefix.length()));
                String suffix = cls.getSection() != null ? cls.getSection() : "CLS";
                sub.setSubCode((prefix.isEmpty() ? "SUB" : prefix) + "-" + suffix);
                sub.setSessions(alloc.getPeriodsPerWeek() != null ? alloc.getPeriodsPerWeek() : "5");
                sub.setSclassName(cls.getId());
                sub.setSchool(schoolId);
                sub.setCreatedAt(now);
                sub.setUpdatedAt(now);
                toSave.add(sub);
            }
        }
        if (!toSave.isEmpty()) {
            subjectRepository.saveAll(toSave);
        }
        return toSave.size();
    }

    private List<SchoolDocument.SubjectAllocationItem> parseSubjectAllocations(Object raw) {
        List<SchoolDocument.SubjectAllocationItem> list = new ArrayList<>();
        if (!(raw instanceof List<?> items)) return list;
        for (Object o : items) {
            if (!(o instanceof Map<?, ?> map)) continue;
            @SuppressWarnings("unchecked")
            Map<String, Object> m = (Map<String, Object>) map;
            String subj = SchoolService.firstNonBlank(m, "subject", "subName");
            if (subj == null) continue;
            SchoolDocument.SubjectAllocationItem item = new SchoolDocument.SubjectAllocationItem();
            item.setSubject(subj);
            item.setTeacher(SchoolService.firstNonBlank(m, "teacher"));
            item.setSections(SchoolService.firstNonBlank(m, "sections"));
            item.setPeriodsPerWeek(SchoolService.firstNonBlank(m, "periodsPerWeek", "sessions"));
            list.add(item);
        }
        return list;
    }

    private List<SchoolDocument.FeeRuleItem> parseFeeRules(Object raw) {
        List<SchoolDocument.FeeRuleItem> list = new ArrayList<>();
        if (!(raw instanceof List<?> items)) return list;
        for (Object o : items) {
            if (!(o instanceof Map<?, ?> map)) continue;
            @SuppressWarnings("unchecked")
            Map<String, Object> m = (Map<String, Object>) map;
            String feeType = SchoolService.firstNonBlank(m, "feeType");
            if (feeType == null) continue;
            SchoolDocument.FeeRuleItem item = new SchoolDocument.FeeRuleItem();
            item.setFeeType(feeType);
            item.setAmount(SchoolService.firstNonBlank(m, "amount"));
            item.setFrequency(SchoolService.firstNonBlank(m, "frequency"));
            item.setDueDate(SchoolService.firstNonBlank(m, "dueDate"));
            list.add(item);
        }
        return list;
    }

    private List<SchoolDocument.OtherStaffItem> parseOtherStaff(Object raw) {
        List<SchoolDocument.OtherStaffItem> list = new ArrayList<>();
        if (!(raw instanceof List<?> items)) return list;
        for (Object o : items) {
            if (!(o instanceof Map<?, ?> map)) continue;
            @SuppressWarnings("unchecked")
            Map<String, Object> m = (Map<String, Object>) map;
            String role = SchoolService.firstNonBlank(m, "role");
            String member = SchoolService.firstNonBlank(m, "staffMember", "name");
            if (role == null && member == null) continue;
            SchoolDocument.OtherStaffItem item = new SchoolDocument.OtherStaffItem();
            item.setRole(role);
            item.setStaffMember(member);
            list.add(item);
        }
        return list;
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
        deleteClassBatch(school, Set.of(id));

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("_id", targetClass.getId());
        res.put("sclassName", targetClass.getSclassName());
        res.put("school", school.getId());
        return ResponseEntity.ok(res);
    }

    @PostMapping("/Sclasses/BulkDelete")
    public ResponseEntity<?> bulkDeleteSclasses(@RequestBody Map<String, Object> body) {
        String schoolRef = SchoolService.firstNonBlank(body, "adminID", "school", "schoolId");
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(schoolRef);
        if (optSchool.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "School not found"));
        }
        Object rawIds = body.get("classIds");
        if (!(rawIds instanceof List<?> idList) || idList.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Select at least one class to delete"));
        }

        Set<String> targetIds = new HashSet<>();
        for (Object item : idList) {
            if (item != null) {
                String trimmed = String.valueOf(item).trim();
                if (!trimmed.isEmpty()) targetIds.add(trimmed);
            }
        }
        if (targetIds.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Select at least one class to delete"));
        }

        SchoolDocument school = optSchool.get();
        Map<String, Integer> counts = deleteClassBatch(school, targetIds);
        return ResponseEntity.ok(counts);
    }

    private Map<String, Integer> deleteClassBatch(SchoolDocument school, Set<String> targetIds) {
        Set<String> validClassIds = new HashSet<>();
        for (SchoolDocument.SchoolClassItem c : school.getClasses()) {
            if (targetIds.contains(c.getId())) {
                validClassIds.add(c.getId());
            }
        }
        if (validClassIds.isEmpty()) {
            return Map.of("deletedClassCount", 0, "deletedStudentCount", 0, "deletedTeacherCount", 0);
        }

        List<UserDocument> allStudents = new ArrayList<>();
        List<UserDocument> allTeachers = new ArrayList<>();
        Set<String> studentIds = new HashSet<>();
        Set<String> teacherIds = new HashSet<>();

        for (String classId : validClassIds) {
            List<UserDocument> clsStudents = userRepository.findBySclassNameAndRole(classId, "Student");
            List<UserDocument> clsTeachers = userRepository.findByTeachSclassAndRole(classId, "Teacher");
            allStudents.addAll(clsStudents);
            allTeachers.addAll(clsTeachers);
            clsStudents.forEach(s -> studentIds.add(s.getId()));
            clsTeachers.forEach(t -> teacherIds.add(t.getId()));
            subjectRepository.deleteBySclassName(classId);
        }

        if (!allStudents.isEmpty()) userRepository.deleteAll(allStudents);
        if (!allTeachers.isEmpty()) userRepository.deleteAll(allTeachers);
        studentIds.forEach(sid -> {
            feeInvoiceRepository.deleteByStudentId(sid);
            studentRecordRepository.deleteByStudentId(sid);
        });

        school.getClasses().removeIf(c -> validClassIds.contains(c.getId()));
        school.getRoles().getStudents().removeIf(studentIds::contains);
        school.getRoles().getTeachers().removeIf(teacherIds::contains);
        school.setUpdatedAt(Instant.now());
        schoolRepository.save(school);

        Map<String, Integer> summary = new LinkedHashMap<>();
        summary.put("deletedClassCount", validClassIds.size());
        summary.put("deletedStudentCount", allStudents.size());
        summary.put("deletedTeacherCount", allTeachers.size());
        return summary;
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
        feeInvoiceRepository.deleteBySchool(school.getId());
        studentRecordRepository.deleteBySchool(school.getId());

        school.setClasses(new ArrayList<>());
        school.getRoles().setStudents(new ArrayList<>());
        school.getRoles().setTeachers(new ArrayList<>());
        school.setUpdatedAt(Instant.now());
        schoolRepository.save(school);

        return ResponseEntity.ok(Map.of("deletedCount", deletedCount));
    }
}
