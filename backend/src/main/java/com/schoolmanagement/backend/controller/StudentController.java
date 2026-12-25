package com.schoolmanagement.backend.controller;

import com.schoolmanagement.backend.model.SchoolDocument;
import com.schoolmanagement.backend.model.SubjectDocument;
import com.schoolmanagement.backend.model.UserDocument;
import com.schoolmanagement.backend.repository.FeeInvoiceRepository;
import com.schoolmanagement.backend.repository.SchoolRepository;
import com.schoolmanagement.backend.repository.StudentRecordRepository;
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
public class StudentController {

    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;
    private final SchoolRepository schoolRepository;
    private final FeeInvoiceRepository feeInvoiceRepository;
    private final StudentRecordRepository studentRecordRepository;
    private final SchoolService schoolService;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public StudentController(
            UserRepository userRepository,
            SubjectRepository subjectRepository,
            SchoolRepository schoolRepository,
            FeeInvoiceRepository feeInvoiceRepository,
            StudentRecordRepository studentRecordRepository,
            SchoolService schoolService,
            BCryptPasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.subjectRepository = subjectRepository;
        this.schoolRepository = schoolRepository;
        this.feeInvoiceRepository = feeInvoiceRepository;
        this.studentRecordRepository = studentRecordRepository;
        this.schoolService = schoolService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/StudentReg")
    public ResponseEntity<?> studentRegister(@RequestBody Map<String, Object> body) {
        String schoolRef = SchoolService.firstNonBlank(body, "adminID", "school", "schoolId");
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(schoolRef);
        if (optSchool.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "School not found"));
        }

        SchoolDocument school = optSchool.get();
        String sclassName = SchoolService.firstNonBlank(body, "sclassName");
        String rawRoll = SchoolService.firstNonBlank(body, "rollNum");
        String rollNum = rawRoll != null ? rawRoll.trim().toUpperCase(Locale.ROOT) : null;

        if (rollNum == null || rollNum.isBlank()) {
            return ResponseEntity.ok(Map.of("message", "Roll Number is required"));
        }

        if (userRepository.findByRollNumAndSchoolAndSclassNameAndRole(rollNum, school.getId(), sclassName, "Student").isPresent()) {
            return ResponseEntity.ok(Map.of("message", "Roll Number already exists"));
        }

        String name = SchoolService.firstNonBlank(body, "name");
        String fatherName = SchoolService.firstNonBlank(body, "fatherName", "father");
        String motherName = SchoolService.firstNonBlank(body, "motherName", "mother");
        String rawPassword = SchoolService.firstNonBlank(body, "password");
        String mobileNumber = SchoolService.firstNonBlank(body, "mobileNumber", "mobile");

        Instant now = Instant.now();

        UserDocument student = new UserDocument();
        student.setName(name);
        student.setFatherName(fatherName);
        student.setMotherName(motherName);
        student.setMobileNumber(mobileNumber);
        student.setRollNum(rollNum);
        student.setPassword(passwordEncoder.encode(rawPassword));
        student.setRole("Student");
        student.setSclassName(sclassName);
        student.setSchool(school.getId());
        student.setSchoolId(school.getSchoolId());
        student.setExamResult(new ArrayList<>());
        student.setAttendance(new ArrayList<>());
        student.setCreatedAt(now);
        student.setUpdatedAt(now);

        UserDocument saved = userRepository.save(student);
        if (!school.getRoles().getStudents().contains(saved.getId())) {
            school.getRoles().getStudents().add(saved.getId());
            school.setUpdatedAt(now);
            schoolRepository.save(school);
        }

        return ResponseEntity.ok(saved);
    }

    @PostMapping("/StudentLogin")
    public ResponseEntity<?> studentLogin(@RequestBody Map<String, Object> body) {
        String rawRoll = SchoolService.firstNonBlank(body, "rollNum");
        String rollNum = rawRoll != null ? rawRoll.trim().toUpperCase(Locale.ROOT) : null;
        String studentName = SchoolService.firstNonBlank(body, "studentName");
        String password = SchoolService.firstNonBlank(body, "password");
        String selectedSchool = SchoolService.firstNonBlank(body, "schoolId", "school");

        if (rollNum == null || password == null) {
            return ResponseEntity.ok(Map.of("message", "Roll number and password are required"));
        }

        List<UserDocument> candidates = selectedSchool != null
                ? userRepository.findStudentsByRollNumAndSchool(rollNum, selectedSchool)
                : userRepository.findByRollNumAndRole(rollNum, "Student");

        if (candidates.isEmpty()) {
            List<UserDocument> pool = selectedSchool != null
                    ? userRepository.findByRole("Student").stream()
                            .filter(s -> selectedSchool.equals(s.getSchool()) || selectedSchool.equals(s.getSchoolId()))
                            .toList()
                    : userRepository.findByRole("Student");
            candidates = pool.stream()
                    .filter(s -> s.getRollNum() != null && rollNum.equalsIgnoreCase(String.valueOf(s.getRollNum()).trim()))
                    .toList();
        }

        if (studentName != null) {
            candidates = candidates.stream()
                    .filter(s -> studentName.equals(s.getName()))
                    .toList();
        }

        if (candidates.isEmpty() && selectedSchool != null) {
            List<UserDocument> anySchool = userRepository.findByRole("Student").stream()
                    .filter(s -> s.getRollNum() != null && rollNum.equalsIgnoreCase(String.valueOf(s.getRollNum()).trim()))
                    .toList();
            if (studentName != null) {
                anySchool = anySchool.stream().filter(s -> studentName.equals(s.getName())).toList();
            }
            if (!anySchool.isEmpty()) {
                return ResponseEntity.ok(Map.of("message", "Student does not belong to the selected school"));
            }
        }

        if (candidates.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Student not found"));
        }

        UserDocument matched = null;
        for (UserDocument candidate : candidates) {
            if (candidate.getPassword() != null && passwordEncoder.matches(password, candidate.getPassword())) {
                matched = candidate;
                break;
            }
        }

        if (matched == null) {
            return ResponseEntity.ok(Map.of("message", "Invalid password"));
        }

        Map<String, Object> response = new LinkedHashMap<>(schoolService.toPopulatedStudent(matched, true));
        response.put("token", jwtService.generateToken(matched));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/Students/{id}")
    public ResponseEntity<?> getStudents(@PathVariable String id) {
        String schoolId = schoolService.resolveSchoolId(id);
        List<UserDocument> students = userRepository.findBySchoolAndRole(schoolId, "Student");
        if (students.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No students found"));
        }
        return ResponseEntity.ok(students.stream().map(s -> schoolService.toPopulatedStudent(s, false)).toList());
    }

    @GetMapping("/Student/{id}")
    public ResponseEntity<?> getStudentDetail(@PathVariable String id) {
        return userRepository.findById(id)
                .filter(u -> "Student".equals(u.getRole()))
                .<ResponseEntity<?>>map(s -> ResponseEntity.ok(schoolService.toPopulatedStudent(s, false)))
                .orElseGet(() -> ResponseEntity.ok(Map.of("message", "No student found")));
    }

    @DeleteMapping("/Student/{id}")
    public ResponseEntity<?> deleteStudent(@PathVariable String id) {
        Optional<UserDocument> opt = userRepository.findById(id).filter(u -> "Student".equals(u.getRole()));
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No student found"));
        }
        UserDocument stu = opt.get();
        userRepository.deleteById(id);
        feeInvoiceRepository.deleteByStudentId(id);
        studentRecordRepository.deleteByStudentId(id);
        if (stu.getSchool() != null) {
            schoolRepository.findById(stu.getSchool()).ifPresent(sch -> {
                sch.getRoles().getStudents().removeIf(id::equals);
                sch.setUpdatedAt(Instant.now());
                schoolRepository.save(sch);
            });
        }
        return ResponseEntity.ok(stu);
    }

    @DeleteMapping("/Students/{id}")
    public ResponseEntity<?> deleteStudents(@PathVariable String id) {
        String schoolId = schoolService.resolveSchoolId(id);
        List<UserDocument> students = userRepository.findBySchoolAndRole(schoolId, "Student");
        if (students.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No students found to delete"));
        }
        Set<String> ids = new HashSet<>();
        students.forEach(s -> ids.add(s.getId()));
        userRepository.deleteAll(students);
        feeInvoiceRepository.deleteBySchool(schoolId);
        studentRecordRepository.deleteBySchool(schoolId);
        schoolRepository.findById(schoolId).ifPresent(sch -> {
            sch.getRoles().getStudents().removeIf(ids::contains);
            sch.setUpdatedAt(Instant.now());
            schoolRepository.save(sch);
        });
        return ResponseEntity.ok(Map.of("deletedCount", students.size()));
    }

    @DeleteMapping("/StudentsClass/{id}")
    public ResponseEntity<?> deleteStudentsByClass(@PathVariable String id) {
        List<UserDocument> students = userRepository.findBySclassNameAndRole(id, "Student");
        if (students.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No students found to delete"));
        }
        Set<String> ids = new HashSet<>();
        Set<String> schoolIds = new HashSet<>();
        for (UserDocument s : students) {
            ids.add(s.getId());
            if (s.getSchool() != null) schoolIds.add(s.getSchool());
        }
        userRepository.deleteAll(students);
        for (String schoolId : schoolIds) {
            schoolRepository.findById(schoolId).ifPresent(sch -> {
                sch.getRoles().getStudents().removeIf(ids::contains);
                sch.setUpdatedAt(Instant.now());
                schoolRepository.save(sch);
            });
        }
        return ResponseEntity.ok(Map.of("deletedCount", students.size()));
    }

    @PutMapping("/Student/{id}")
    public ResponseEntity<?> updateStudent(@PathVariable String id, @RequestBody Map<String, Object> body) {
        return userRepository.findById(id).filter(u -> "Student".equals(u.getRole())).map(stu -> {
            if (body.containsKey("name")) stu.setName(SchoolService.firstNonBlank(body, "name"));
            if (body.containsKey("fatherName")) stu.setFatherName(SchoolService.firstNonBlank(body, "fatherName"));
            if (body.containsKey("motherName")) stu.setMotherName(SchoolService.firstNonBlank(body, "motherName"));
            if (body.containsKey("mobileNumber")) stu.setMobileNumber(SchoolService.firstNonBlank(body, "mobileNumber"));
            if (body.containsKey("rollNum")) {
                String updatedRoll = SchoolService.firstNonBlank(body, "rollNum");
                if (updatedRoll != null) stu.setRollNum(updatedRoll.trim().toUpperCase(Locale.ROOT));
            }
            if (body.containsKey("sclassName")) stu.setSclassName(SchoolService.firstNonBlank(body, "sclassName"));
            String newPw = SchoolService.firstNonBlank(body, "password");
            if (newPw != null) stu.setPassword(passwordEncoder.encode(newPw));
            stu.setUpdatedAt(Instant.now());
            return ResponseEntity.ok((Object) userRepository.save(stu));
        }).orElseGet(() -> ResponseEntity.ok(Map.of("message", "Student not found")));
    }

    @PutMapping("/UpdateExamResult/{id}")
    public ResponseEntity<?> updateExamResult(@PathVariable String id, @RequestBody Map<String, Object> body) {
        String subName = SchoolService.firstNonBlank(body, "subName");
        Integer marksObtained = parseInteger(body.get("marksObtained"));

        Optional<UserDocument> opt = userRepository.findById(id).filter(u -> "Student".equals(u.getRole()));
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Student not found"));
        }

        UserDocument student = opt.get();
        List<UserDocument.ExamResultItem> list = student.ensureExamResult();
        Optional<UserDocument.ExamResultItem> existing = list.stream()
                .filter(r -> subName != null && subName.equals(r.getSubName()))
                .findFirst();

        if (existing.isPresent()) {
            existing.get().setMarksObtained(marksObtained);
        } else {
            UserDocument.ExamResultItem item = new UserDocument.ExamResultItem();
            item.setSubName(subName);
            item.setMarksObtained(marksObtained);
            list.add(item);
        }
        student.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(userRepository.save(student));
    }

    @PutMapping("/StudentAttendance/{id}")
    public ResponseEntity<?> studentAttendance(@PathVariable String id, @RequestBody Map<String, Object> body) {
        String subName = SchoolService.firstNonBlank(body, "subName");
        String status = SchoolService.firstNonBlank(body, "status");
        Instant date = SchoolService.parseInstant(body.get("date"));
        LocalDate targetDay = date.atZone(ZoneOffset.UTC).toLocalDate();

        Optional<UserDocument> opt = userRepository.findById(id).filter(u -> "Student".equals(u.getRole()));
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Student not found"));
        }
        UserDocument student = opt.get();
        SubjectDocument subject = subName != null ? subjectRepository.findById(subName).orElse(null) : null;

        List<UserDocument.AttendanceItem> attList = student.ensureAttendance();
        Optional<UserDocument.AttendanceItem> existing = attList.stream()
                .filter(a -> a.getDate() != null
                        && a.getDate().atZone(ZoneOffset.UTC).toLocalDate().equals(targetDay)
                        && subName != null && subName.equals(a.getSubName()))
                .findFirst();

        if (existing.isPresent()) {
            existing.get().setStatus(status);
        } else {
            long attended = attList.stream().filter(a -> subName != null && subName.equals(a.getSubName())).count();
            int maxSessions = subject != null && subject.getSessions() != null ? parseIntSafe(subject.getSessions(), Integer.MAX_VALUE) : Integer.MAX_VALUE;
            if (attended >= maxSessions) {
                return ResponseEntity.ok(Map.of("message", "Maximum attendance limit reached"));
            }
            UserDocument.AttendanceItem item = new UserDocument.AttendanceItem();
            item.setDate(date);
            item.setStatus(status);
            item.setSubName(subName);
            attList.add(item);
        }

        student.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(userRepository.save(student));
    }

    @PutMapping("/RemoveAllStudentsSubAtten/{id}")
    public ResponseEntity<?> clearAllStudentsAttendanceBySubject(@PathVariable String id) {
        List<UserDocument> allStudents = userRepository.findAll().stream()
                .filter(u -> "Student".equals(u.getRole()))
                .toList();
        int modified = 0;
        for (UserDocument s : allStudents) {
            if (s.ensureAttendance().removeIf(a -> id.equals(a.getSubName()))) {
                s.setUpdatedAt(Instant.now());
                userRepository.save(s);
                modified++;
            }
        }
        return ResponseEntity.ok(Map.of("modifiedCount", modified));
    }

    @PutMapping("/RemoveAllStudentsAtten/{id}")
    public ResponseEntity<?> clearAllStudentsAttendance(@PathVariable String id) {
        String schoolId = schoolService.resolveSchoolId(id);
        List<UserDocument> students = userRepository.findBySchoolAndRole(schoolId, "Student");
        for (UserDocument s : students) {
            s.setAttendance(new ArrayList<>());
            s.setUpdatedAt(Instant.now());
        }
        userRepository.saveAll(students);
        return ResponseEntity.ok(Map.of("modifiedCount", students.size()));
    }

    @PutMapping("/RemoveStudentSubAtten/{id}")
    public ResponseEntity<?> removeStudentAttendanceBySubject(@PathVariable String id, @RequestBody Map<String, Object> body) {
        String subId = SchoolService.firstNonBlank(body, "subId", "subName");
        return userRepository.findById(id).map(s -> {
            boolean removed = s.ensureAttendance().removeIf(a -> subId != null && subId.equals(a.getSubName()));
            s.setUpdatedAt(Instant.now());
            userRepository.save(s);
            return ResponseEntity.ok(Map.of("modifiedCount", removed ? 1 : 0));
        }).orElseGet(() -> ResponseEntity.ok(Map.of("modifiedCount", 0)));
    }

    @PutMapping("/RemoveStudentAtten/{id}")
    public ResponseEntity<?> removeStudentAttendance(@PathVariable String id) {
        return userRepository.findById(id).map(s -> {
            s.setAttendance(new ArrayList<>());
            s.setUpdatedAt(Instant.now());
            userRepository.save(s);
            return ResponseEntity.ok(Map.of("modifiedCount", 1));
        }).orElseGet(() -> ResponseEntity.ok(Map.of("modifiedCount", 0)));
    }

    private static Integer parseInteger(Object val) {
        if (val == null) return null;
        if (val instanceof Number n) return n.intValue();
        try {
            return Integer.parseInt(String.valueOf(val).trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static int parseIntSafe(String str, int fallback) {
        try {
            return Integer.parseInt(str.trim());
        } catch (Exception e) {
            return fallback;
        }
    }
}
