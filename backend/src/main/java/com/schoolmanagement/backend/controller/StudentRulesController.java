package com.schoolmanagement.backend.controller;

import com.schoolmanagement.backend.model.SchoolDocument;
import com.schoolmanagement.backend.model.StudentRecordDocument;
import com.schoolmanagement.backend.model.UserDocument;
import com.schoolmanagement.backend.repository.SchoolRepository;
import com.schoolmanagement.backend.repository.StudentRecordRepository;
import com.schoolmanagement.backend.repository.UserRepository;
import com.schoolmanagement.backend.service.SchoolService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
public class StudentRulesController {

    private final SchoolRepository schoolRepository;
    private final UserRepository userRepository;
    private final StudentRecordRepository studentRecordRepository;
    private final SchoolService schoolService;

    public StudentRulesController(
            SchoolRepository schoolRepository,
            UserRepository userRepository,
            StudentRecordRepository studentRecordRepository,
            SchoolService schoolService
    ) {
        this.schoolRepository = schoolRepository;
        this.userRepository = userRepository;
        this.studentRecordRepository = studentRecordRepository;
        this.schoolService = schoolService;
    }

    @GetMapping("/StudentRules/Config/{id}")
    public ResponseEntity<?> getRulesConfig(@PathVariable String id) {
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(id);
        if (optSchool.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "School not found"));
        }
        SchoolDocument school = optSchool.get();
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("rules", school.effectiveStudentRules());
        res.put("academicCalendar", school.getAcademicCalendar());
        return ResponseEntity.ok(res);
    }

    @PutMapping("/StudentRules/Config/{id}")
    public ResponseEntity<?> updateRulesConfig(
            @PathVariable String id,
            @RequestBody Map<String, Object> body
    ) {
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(id);
        if (optSchool.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "School not found"));
        }
        SchoolDocument school = optSchool.get();
        SchoolDocument.StudentRulesConfig cfg = school.effectiveStudentRules();

        Integer minAtt = parseInt(body.get("minAttendancePct"));
        if (minAtt != null) cfg.setMinAttendancePct(Math.max(1, Math.min(100, minAtt)));

        Integer maxWarn = parseInt(body.get("maxUniformWarnings"));
        if (maxWarn != null) cfg.setMaxUniformWarnings(Math.max(1, Math.min(20, maxWarn)));

        Integer passMarks = parseInt(body.get("minPassMarks"));
        if (passMarks != null) cfg.setMinPassMarks(Math.max(1, Math.min(100, passMarks)));

        setIfPresent(body, "uniformPolicy", cfg::setUniformPolicy);
        setIfPresent(body, "disciplinePolicy", cfg::setDisciplinePolicy);
        setIfPresent(body, "leavePolicy", cfg::setLeavePolicy);
        setIfPresent(body, "examPolicy", cfg::setExamPolicy);
        setIfPresent(body, "teacherWorkingHours", cfg::setTeacherWorkingHours);
        setIfPresent(body, "teacherAttendancePolicy", cfg::setTeacherAttendancePolicy);
        setIfPresent(body, "teacherHolidayPolicy", cfg::setTeacherHolidayPolicy);
        setIfPresent(body, "teacherResponsibilities", cfg::setTeacherResponsibilities);
        setIfPresent(body, "feeRegulations", cfg::setFeeRegulations);
        setIfPresent(body, "feeIncreasePolicy", cfg::setFeeIncreasePolicy);
        setIfPresent(body, "admissionRegulations", cfg::setAdmissionRegulations);
        setIfPresent(body, "managementRegulations", cfg::setManagementRegulations);
        setIfPresent(body, "studentRightsPolicy", cfg::setStudentRightsPolicy);
        setIfPresent(body, "schoolWorkingDays", cfg::setSchoolWorkingDays);
        setIfPresent(body, "schoolRegularHours", cfg::setSchoolRegularHours);
        setIfPresent(body, "schoolHalfDayHours", cfg::setSchoolHalfDayHours);
        setIfPresent(body, "schoolHolidaySummary", cfg::setSchoolHolidaySummary);

        school.setStudentRules(cfg);
        school.setUpdatedAt(Instant.now());
        schoolRepository.save(school);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("rules", cfg);
        res.put("academicCalendar", school.getAcademicCalendar());
        return ResponseEntity.ok(res);
    }

    @PostMapping("/StudentRules/Calendar/{id}")
    public ResponseEntity<?> addCalendarEvent(
            @PathVariable String id,
            @RequestBody Map<String, Object> body
    ) {
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(id);
        if (optSchool.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "School not found"));
        }
        String date = SchoolService.firstNonBlank(body, "date");
        String title = SchoolService.firstNonBlank(body, "title");
        String type = SchoolService.firstNonBlank(body, "type");
        String notes = SchoolService.firstNonBlank(body, "notes");
        if (date == null || title == null) {
            return ResponseEntity.ok(Map.of("message", "Event date and title are required"));
        }

        SchoolDocument school = optSchool.get();
        SchoolDocument.CalendarEventItem item = new SchoolDocument.CalendarEventItem();
        item.setDate(date);
        item.setTitle(title);
        item.setType(type != null ? type : "Event");
        item.setNotes(notes);

        List<SchoolDocument.CalendarEventItem> list = new ArrayList<>(school.getAcademicCalendar());
        list.add(item);
        list.sort(Comparator.comparing(e -> e.getDate() != null ? e.getDate() : ""));
        school.setAcademicCalendar(list);
        school.setUpdatedAt(Instant.now());
        schoolRepository.save(school);
        return ResponseEntity.ok(list);
    }

    @DeleteMapping("/StudentRules/Calendar/{schoolRef}/{eventId}")
    public ResponseEntity<?> deleteCalendarEvent(
            @PathVariable String schoolRef,
            @PathVariable String eventId
    ) {
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(schoolRef);
        if (optSchool.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "School not found"));
        }
        SchoolDocument school = optSchool.get();
        List<SchoolDocument.CalendarEventItem> list = new ArrayList<>(school.getAcademicCalendar());
        list.removeIf(e -> eventId.equals(e.getId()));
        school.setAcademicCalendar(list);
        school.setUpdatedAt(Instant.now());
        schoolRepository.save(school);
        return ResponseEntity.ok(list);
    }

    private static void setIfPresent(Map<String, Object> body, String key, java.util.function.Consumer<String> setter) {
        String val = SchoolService.firstNonBlank(body, key);
        if (val != null) setter.accept(val);
    }

    @GetMapping("/StudentRules/Records/{id}")
    public ResponseEntity<?> listRecords(
            @PathVariable String id,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String studentId,
            @RequestParam(required = false) String classId
    ) {
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(id);
        if (optSchool.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }
        SchoolDocument school = optSchool.get();
        List<StudentRecordDocument> raw = (category != null && !category.isBlank())
                ? studentRecordRepository.findBySchoolAndCategory(school.getId(), normalizeCategory(category))
                : studentRecordRepository.findBySchool(school.getId());

        Map<String, UserDocument> studentMap = new HashMap<>();
        userRepository.findBySchoolAndRole(school.getId(), "Student")
                .forEach(s -> studentMap.put(s.getId(), s));

        List<Map<String, Object>> result = new ArrayList<>();
        raw.stream()
                .sorted(Comparator.comparing(
                        (StudentRecordDocument r) -> r.getCreatedAt() != null ? r.getCreatedAt() : Instant.EPOCH
                ).reversed())
                .forEach(rec -> {
                    if (studentId != null && !studentId.isBlank() && !studentId.equals(rec.getStudentId())) {
                        return;
                    }
                    UserDocument stu = studentMap.get(rec.getStudentId());
                    if (classId != null && !classId.isBlank() && (stu == null || !classId.equals(stu.getSclassName()))) {
                        return;
                    }
                    result.add(toPopulatedRecord(rec, stu));
                });

        return ResponseEntity.ok(result);
    }

    @GetMapping("/StudentRules/My/{studentId}")
    public ResponseEntity<?> getStudentOverview(@PathVariable String studentId) {
        Optional<UserDocument> optStu = userRepository.findById(studentId)
                .filter(u -> "Student".equals(u.getRole()));
        if (optStu.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Student not found"));
        }
        UserDocument student = optStu.get();
        Optional<SchoolDocument> schOpt = schoolRepository.findById(student.getSchool());
        SchoolDocument.StudentRulesConfig rules = schOpt
                .map(SchoolDocument::effectiveStudentRules)
                .orElseGet(SchoolDocument.StudentRulesConfig::new);
        List<SchoolDocument.CalendarEventItem> calendar = schOpt
                .map(SchoolDocument::getAcademicCalendar)
                .orElseGet(List::of);

        List<StudentRecordDocument> records = studentRecordRepository.findByStudentId(student.getId()).stream()
                .sorted(Comparator.comparing(
                        (StudentRecordDocument r) -> r.getCreatedAt() != null ? r.getCreatedAt() : Instant.EPOCH
                ).reversed())
                .toList();

        List<Map<String, Object>> uniformWarnings = new ArrayList<>();
        List<Map<String, Object>> disciplineRecords = new ArrayList<>();
        List<Map<String, Object>> leaveRequests = new ArrayList<>();

        for (StudentRecordDocument rec : records) {
            Map<String, Object> item = toPopulatedRecord(rec, student);
            if ("Uniform".equalsIgnoreCase(rec.getCategory())) {
                uniformWarnings.add(item);
            } else if ("Discipline".equalsIgnoreCase(rec.getCategory())) {
                disciplineRecords.add(item);
            } else if ("Leave".equalsIgnoreCase(rec.getCategory())) {
                leaveRequests.add(item);
            }
        }

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("rules", rules);
        res.put("academicCalendar", calendar);
        res.put("uniformWarnings", uniformWarnings);
        res.put("disciplineRecords", disciplineRecords);
        res.put("leaveRequests", leaveRequests);
        return ResponseEntity.ok(res);
    }

    @PostMapping("/StudentRules/Warning")
    public ResponseEntity<?> issueWarning(
            @RequestBody Map<String, Object> body,
            Authentication authentication
    ) {
        String studentId = SchoolService.firstNonBlank(body, "studentId");
        String category = normalizeCategory(SchoolService.firstNonBlank(body, "category"));
        String title = SchoolService.firstNonBlank(body, "title", "reason");
        String details = SchoolService.firstNonBlank(body, "details", "notes");
        String severity = SchoolService.firstNonBlank(body, "severity");

        if (studentId == null || title == null) {
            return ResponseEntity.ok(Map.of("message", "Student and reason are required"));
        }
        if (!"Uniform".equals(category) && !"Discipline".equals(category)) {
            return ResponseEntity.ok(Map.of("message", "Category must be Uniform or Discipline"));
        }

        Optional<UserDocument> optStu = userRepository.findById(studentId)
                .filter(u -> "Student".equals(u.getRole()));
        if (optStu.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Student not found"));
        }
        UserDocument student = optStu.get();

        Instant now = Instant.now();
        StudentRecordDocument rec = new StudentRecordDocument();
        rec.setSchool(student.getSchool());
        rec.setSchoolId(student.getSchoolId());
        rec.setStudentId(student.getId());
        rec.setCategory(category);
        rec.setTitle(title);
        rec.setDetails(details);
        rec.setSeverity("Discipline".equals(category) ? (severity != null ? severity : "Minor") : "Warning");
        rec.setStatus("Active");
        rec.setDate(now);
        rec.setCreatedAt(now);
        rec.setUpdatedAt(now);
        attachActor(rec, authentication, body);

        StudentRecordDocument saved = studentRecordRepository.save(rec);
        return ResponseEntity.ok(toPopulatedRecord(saved, student));
    }

    @PostMapping("/StudentRules/Leave")
    public ResponseEntity<?> submitLeave(
            @RequestBody Map<String, Object> body,
            Authentication authentication
    ) {
        String studentId = SchoolService.firstNonBlank(body, "studentId");
        if (studentId == null && authentication != null) {
            studentId = String.valueOf(authentication.getPrincipal());
        }
        String fromDate = SchoolService.firstNonBlank(body, "fromDate");
        String toDate = SchoolService.firstNonBlank(body, "toDate");
        String reason = SchoolService.firstNonBlank(body, "reason", "title");
        String details = SchoolService.firstNonBlank(body, "details");

        if (studentId == null || fromDate == null || reason == null) {
            return ResponseEntity.ok(Map.of("message", "Student, start date, and reason are required"));
        }

        Optional<UserDocument> optStu = userRepository.findById(studentId)
                .filter(u -> "Student".equals(u.getRole()));
        if (optStu.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Student not found"));
        }
        UserDocument student = optStu.get();

        Instant now = Instant.now();
        StudentRecordDocument rec = new StudentRecordDocument();
        rec.setSchool(student.getSchool());
        rec.setSchoolId(student.getSchoolId());
        rec.setStudentId(student.getId());
        rec.setCategory("Leave");
        rec.setTitle(reason);
        rec.setDetails(details);
        rec.setFromDate(fromDate);
        rec.setToDate(toDate != null ? toDate : fromDate);
        rec.setStatus("Pending");
        rec.setDate(now);
        rec.setCreatedAt(now);
        rec.setUpdatedAt(now);
        attachActor(rec, authentication, body);

        StudentRecordDocument saved = studentRecordRepository.save(rec);
        return ResponseEntity.ok(toPopulatedRecord(saved, student));
    }

    @PutMapping("/StudentRules/Record/{id}/Status")
    public ResponseEntity<?> updateRecordStatus(
            @PathVariable String id,
            @RequestBody Map<String, Object> body,
            Authentication authentication
    ) {
        Optional<StudentRecordDocument> opt = studentRecordRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Record not found"));
        }
        String status = SchoolService.firstNonBlank(body, "status");
        String reviewNote = SchoolService.firstNonBlank(body, "reviewNote");
        if (status == null) {
            return ResponseEntity.ok(Map.of("message", "Status is required"));
        }

        StudentRecordDocument rec = opt.get();
        Instant now = Instant.now();
        rec.setStatus(status);
        if (reviewNote != null) rec.setReviewNote(reviewNote);
        if (authentication != null) rec.setReviewedBy(String.valueOf(authentication.getPrincipal()));
        rec.setReviewedAt(now);
        rec.setUpdatedAt(now);
        StudentRecordDocument saved = studentRecordRepository.save(rec);

        UserDocument stu = rec.getStudentId() != null
                ? userRepository.findById(rec.getStudentId()).orElse(null)
                : null;
        return ResponseEntity.ok(toPopulatedRecord(saved, stu));
    }

    @DeleteMapping("/StudentRules/Record/{id}")
    public ResponseEntity<?> deleteRecord(@PathVariable String id) {
        if (!studentRecordRepository.existsById(id)) {
            return ResponseEntity.ok(Map.of("message", "Record not found"));
        }
        studentRecordRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("deleted", true));
    }

    private void attachActor(StudentRecordDocument rec, Authentication auth, Map<String, Object> body) {
        String actorId = auth != null ? String.valueOf(auth.getPrincipal()) : SchoolService.firstNonBlank(body, "issuedBy");
        if (actorId != null) {
            rec.setIssuedBy(actorId);
            userRepository.findById(actorId).ifPresent(u -> {
                rec.setIssuedByName(u.getName());
                rec.setIssuedByRole(u.getRole());
            });
        }
        if (rec.getIssuedByName() == null) {
            rec.setIssuedByName("Staff");
        }
    }

    private Map<String, Object> toPopulatedRecord(StudentRecordDocument rec, UserDocument stu) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("_id", rec.getId());
        m.put("category", rec.getCategory());
        m.put("title", rec.getTitle());
        m.put("details", rec.getDetails());
        m.put("severity", rec.getSeverity());
        m.put("status", rec.getStatus());
        m.put("fromDate", rec.getFromDate());
        m.put("toDate", rec.getToDate());
        m.put("issuedBy", rec.getIssuedBy());
        m.put("issuedByName", rec.getIssuedByName());
        m.put("issuedByRole", rec.getIssuedByRole());
        m.put("reviewNote", rec.getReviewNote());
        m.put("reviewedAt", rec.getReviewedAt());
        m.put("date", rec.getDate());
        m.put("createdAt", rec.getCreatedAt());

        if (stu != null) {
            Map<String, Object> sMap = new LinkedHashMap<>();
            sMap.put("_id", stu.getId());
            sMap.put("name", stu.getName());
            sMap.put("rollNum", stu.getRollNum());
            sMap.put("sclassName", schoolService.findClassSummary(stu.getSclassName()));
            m.put("student", sMap);
        }
        return m;
    }

    private static String normalizeCategory(String raw) {
        if (raw == null) return "";
        String lower = raw.trim().toLowerCase(Locale.ROOT);
        if (lower.startsWith("uni")) return "Uniform";
        if (lower.startsWith("dis")) return "Discipline";
        if (lower.startsWith("lea")) return "Leave";
        return raw.trim();
    }

    private static Integer parseInt(Object val) {
        if (val == null) return null;
        try {
            return Integer.parseInt(String.valueOf(val).trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
