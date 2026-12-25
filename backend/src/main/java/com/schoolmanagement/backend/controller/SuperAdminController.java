package com.schoolmanagement.backend.controller;

import com.schoolmanagement.backend.model.ComplainDocument;
import com.schoolmanagement.backend.model.NoticeDocument;
import com.schoolmanagement.backend.model.SchoolDocument;
import com.schoolmanagement.backend.model.SubjectDocument;
import com.schoolmanagement.backend.model.UserDocument;
import com.schoolmanagement.backend.repository.ComplainRepository;
import com.schoolmanagement.backend.repository.FeeInvoiceRepository;
import com.schoolmanagement.backend.repository.NoticeRepository;
import com.schoolmanagement.backend.repository.SchoolRepository;
import com.schoolmanagement.backend.repository.StudentRecordRepository;
import com.schoolmanagement.backend.repository.SubjectRepository;
import com.schoolmanagement.backend.repository.UserRepository;
import com.schoolmanagement.backend.security.JwtService;
import com.schoolmanagement.backend.service.SchoolService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
public class SuperAdminController {

    private final UserRepository userRepository;
    private final SchoolRepository schoolRepository;
    private final SubjectRepository subjectRepository;
    private final NoticeRepository noticeRepository;
    private final ComplainRepository complainRepository;
    private final FeeInvoiceRepository feeInvoiceRepository;
    private final StudentRecordRepository studentRecordRepository;
    private final SchoolService schoolService;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public SuperAdminController(
            UserRepository userRepository,
            SchoolRepository schoolRepository,
            SubjectRepository subjectRepository,
            NoticeRepository noticeRepository,
            ComplainRepository complainRepository,
            FeeInvoiceRepository feeInvoiceRepository,
            StudentRecordRepository studentRecordRepository,
            SchoolService schoolService,
            BCryptPasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.schoolRepository = schoolRepository;
        this.subjectRepository = subjectRepository;
        this.noticeRepository = noticeRepository;
        this.complainRepository = complainRepository;
        this.feeInvoiceRepository = feeInvoiceRepository;
        this.studentRecordRepository = studentRecordRepository;
        this.schoolService = schoolService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/SuperAdminReg")
    public ResponseEntity<?> superAdminRegister(@RequestBody Map<String, Object> body) {
        String name = SchoolService.firstNonBlank(body, "name");
        String email = SchoolService.firstNonBlank(body, "email");
        String password = SchoolService.firstNonBlank(body, "password");

        if (name == null || email == null || password == null) {
            return ResponseEntity.ok(Map.of("message", "Name, email, and password are required"));
        }
        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.ok(Map.of("message", "Email already exists"));
        }

        Instant now = Instant.now();
        UserDocument superAdmin = new UserDocument();
        superAdmin.setId(UUID.randomUUID().toString());
        superAdmin.setName(name);
        superAdmin.setEmail(email);
        superAdmin.setPassword(passwordEncoder.encode(password));
        superAdmin.setRole("SuperAdmin");
        superAdmin.setCreatedAt(now);
        superAdmin.setUpdatedAt(now);

        UserDocument saved = userRepository.save(superAdmin);
        saved.setToken(jwtService.generateToken(saved));
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/SuperAdminLogin")
    public ResponseEntity<?> superAdminLogin(@RequestBody Map<String, Object> body) {
        String email = SchoolService.firstNonBlank(body, "email");
        String password = SchoolService.firstNonBlank(body, "password");

        if (email == null || password == null) {
            return ResponseEntity.ok(Map.of("message", "Email and password are required"));
        }

        Optional<UserDocument> opt = userRepository.findByEmailAndRole(email, "SuperAdmin");
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "SuperAdmin account not found"));
        }

        UserDocument superAdmin = opt.get();
        String stored = superAdmin.getPassword();
        boolean matches = stored != null && (stored.startsWith("$2")
                ? passwordEncoder.matches(password, stored)
                : password.equals(stored));

        if (!matches) {
            return ResponseEntity.ok(Map.of("message", "Invalid password"));
        }

        superAdmin.setToken(jwtService.generateToken(superAdmin));
        return ResponseEntity.ok(superAdmin);
    }

    @GetMapping("/SuperAdmin/Overview")
    public ResponseEntity<?> getOverview() {
        List<SchoolDocument> allSchools = schoolRepository.findAll();
        List<UserDocument> allUsers = userRepository.findAll();
        List<SubjectDocument> allSubjects = subjectRepository.findAll();
        List<NoticeDocument> allNotices = noticeRepository.findAll();
        List<ComplainDocument> allComplains = complainRepository.findAll();

        long totalAdmins = allUsers.stream().filter(u -> "Admin".equals(u.getRole())).count();
        long totalTeachers = allUsers.stream().filter(u -> "Teacher".equals(u.getRole())).count();
        long totalStudents = allUsers.stream().filter(u -> "Student".equals(u.getRole())).count();
        long totalClasses = allSchools.stream().mapToLong(s -> s.getClasses() != null ? s.getClasses().size() : 0).sum();

        List<Map<String, Object>> schoolRows = new ArrayList<>();
        for (SchoolDocument s : allSchools) {
            Optional<UserDocument> primaryAdmin = s.getAdminId() != null
                    ? allUsers.stream().filter(u -> s.getAdminId().equals(u.getId())).findFirst()
                    : Optional.empty();
            String approvalStatus = primaryAdmin
                    .map(UserDocument::getApprovalStatus)
                    .orElse("Approved");
            if (approvalStatus == null || approvalStatus.isBlank()) {
                approvalStatus = "Approved";
            }

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("_id", s.getId());
            row.put("schoolId", s.getSchoolId());
            row.put("schoolName", s.getSchoolName());
            row.put("approvalStatus", approvalStatus);
            row.put("admin", schoolService.userSummary(s.getAdminId(), false));
            row.put("classCount", s.getClasses() != null ? s.getClasses().size() : 0);
            row.put("studentCount", allUsers.stream().filter(u -> "Student".equals(u.getRole()) && s.getId().equals(u.getSchool())).count());
            row.put("teacherCount", allUsers.stream().filter(u -> "Teacher".equals(u.getRole()) && s.getId().equals(u.getSchool())).count());
            row.put("subjectCount", allSubjects.stream().filter(sub -> s.getId().equals(sub.getSchool())).count());
            row.put("noticeCount", allNotices.stream().filter(n -> s.getId().equals(n.getSchool())).count());
            row.put("complainCount", allComplains.stream().filter(c -> s.getId().equals(c.getSchool())).count());
            row.put("createdAt", s.getCreatedAt());
            schoolRows.add(row);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalSchools", allSchools.size());
        result.put("totalAdmins", totalAdmins);
        result.put("totalTeachers", totalTeachers);
        result.put("totalStudents", totalStudents);
        result.put("totalClasses", totalClasses);
        result.put("totalSubjects", allSubjects.size());
        result.put("totalNotices", allNotices.size());
        result.put("totalComplains", allComplains.size());
        result.put("schools", schoolRows);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/SuperAdmin/SchoolCreate")
    public ResponseEntity<?> createSchool(@RequestBody Map<String, Object> body) {
        String name = SchoolService.firstNonBlank(body, "name");
        String email = SchoolService.firstNonBlank(body, "email");
        String password = SchoolService.firstNonBlank(body, "password");
        String schoolName = SchoolService.firstNonBlank(body, "schoolName");

        if (name == null || email == null || password == null || schoolName == null) {
            return ResponseEntity.ok(Map.of("message", "Name, email, school name, and password are required"));
        }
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
        admin.setId(UUID.randomUUID().toString());
        admin.setName(name);
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(password));
        admin.setRole("Admin");
        admin.setSchoolName(schoolName);
        admin.setSchool(schoolUuid);
        admin.setSchoolId(schoolUuid);
        admin.setApprovalStatus("Approved");
        admin.setReviewedAt(now);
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
            return ResponseEntity.ok(schoolService.toPopulatedSchool(school));
        } catch (Exception ex) {
            userRepository.deleteById(savedAdmin.getId());
            throw ex;
        }
    }

    @DeleteMapping("/SuperAdmin/School/{id}")
    public ResponseEntity<?> deleteSchool(@PathVariable String id) {
        Optional<SchoolDocument> opt = schoolService.resolveSchool(id);
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "School not found"));
        }

        String schoolDocId = opt.get().getId();
        subjectRepository.deleteBySchool(schoolDocId);
        noticeRepository.deleteBySchool(schoolDocId);
        complainRepository.deleteBySchool(schoolDocId);
        feeInvoiceRepository.deleteBySchool(schoolDocId);
        studentRecordRepository.deleteBySchool(schoolDocId);
        long usersDeleted = userRepository.deleteBySchool(schoolDocId);
        schoolRepository.deleteById(schoolDocId);

        return ResponseEntity.ok(Map.of(
                "deletedSchoolId", schoolDocId,
                "usersDeleted", usersDeleted
        ));
    }

    @GetMapping("/SuperAdmin/Users")
    public ResponseEntity<?> listUsers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String schoolId
    ) {
        List<UserDocument> users = (role != null && !role.isBlank() && !"All".equalsIgnoreCase(role))
                ? userRepository.findByRole(role)
                : userRepository.findAll();

        String resolvedSchool = (schoolId != null && !schoolId.isBlank())
                ? schoolService.resolveSchoolId(schoolId)
                : null;

        List<Map<String, Object>> rows = new ArrayList<>();
        for (UserDocument u : users) {
            if ("SuperAdmin".equals(u.getRole())) {
                continue;
            }
            if (resolvedSchool != null && !resolvedSchool.equals(u.getSchool())) {
                continue;
            }
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("_id", u.getId());
            m.put("name", u.getName());
            m.put("role", u.getRole());
            m.put("email", u.getEmail());
            m.put("rollNum", u.getRollNum());
            m.put("school", schoolService.schoolSummary(u.getSchool()));
            m.put("sclassName", u.getSclassName() != null
                    ? schoolService.findClassSummary(u.getSclassName())
                    : schoolService.findClassSummary(u.getTeachSclass()));
            m.put("createdAt", u.getCreatedAt());
            rows.add(m);
        }
        return ResponseEntity.ok(rows);
    }

    @DeleteMapping("/SuperAdmin/User/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        Optional<UserDocument> opt = userRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "User not found"));
        }
        UserDocument u = opt.get();
        if ("SuperAdmin".equals(u.getRole())) {
            return ResponseEntity.ok(Map.of("message", "Cannot delete platform SuperAdmin"));
        }
        if ("Admin".equals(u.getRole())) {
            return ResponseEntity.ok(Map.of("message", "Delete the school directly to remove its primary admin"));
        }

        if ("Teacher".equals(u.getRole()) && u.getTeachSubject() != null) {
            subjectRepository.findById(u.getTeachSubject()).ifPresent(sub -> {
                if (id.equals(sub.getTeacher())) {
                    sub.setTeacher(null);
                    subjectRepository.save(sub);
                }
            });
        }

        if (u.getSchool() != null) {
            schoolRepository.findById(u.getSchool()).ifPresent(s -> {
                if ("Teacher".equals(u.getRole())) {
                    s.getRoles().getTeachers().remove(id);
                } else if ("Student".equals(u.getRole())) {
                    s.getRoles().getStudents().remove(id);
                }
                schoolRepository.save(s);
            });
        }

        userRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("deletedUserId", id));
    }

    @GetMapping("/SuperAdmin/School/{id}/Details")
    public ResponseEntity<?> getSchoolFullDetails(@PathVariable String id) {
        Optional<SchoolDocument> opt = schoolService.resolveSchool(id);
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "School not found"));
        }

        SchoolDocument school = opt.get();
        String schoolDocId = school.getId();

        List<UserDocument> schoolUsers = userRepository.findBySchool(schoolDocId);
        List<Map<String, Object>> admins = schoolUsers.stream()
                .filter(u -> "Admin".equals(u.getRole()))
                .map(u -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("_id", u.getId());
                    m.put("name", u.getName());
                    m.put("email", u.getEmail());
                    m.put("role", u.getRole());
                    m.put("createdAt", u.getCreatedAt());
                    return m;
                })
                .toList();

        List<Map<String, Object>> teachers = schoolUsers.stream()
                .filter(u -> "Teacher".equals(u.getRole()))
                .map(schoolService::toPopulatedTeacher)
                .toList();

        List<Map<String, Object>> students = schoolUsers.stream()
                .filter(u -> "Student".equals(u.getRole()))
                .map(s -> schoolService.toPopulatedStudent(s, false))
                .toList();

        List<Map<String, Object>> subjects = subjectRepository.findBySchool(schoolDocId).stream()
                .map(sub -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("_id", sub.getId());
                    m.put("subName", sub.getSubName());
                    m.put("subCode", sub.getSubCode());
                    m.put("sessions", sub.getSessions());
                    m.put("sclassName", schoolService.findClassSummary(sub.getSclassName()));
                    m.put("teacher", schoolService.userSummary(sub.getTeacher(), false));
                    return m;
                })
                .toList();

        List<Map<String, Object>> notices = noticeRepository.findBySchool(schoolDocId).stream()
                .map(n -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("_id", n.getId());
                    m.put("title", n.getTitle());
                    m.put("details", n.getDetails());
                    m.put("date", n.getDate());
                    return m;
                })
                .toList();

        List<Map<String, Object>> complains = complainRepository.findBySchool(schoolDocId).stream()
                .map(c -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("_id", c.getId());
                    m.put("complaint", c.getComplaint());
                    m.put("date", c.getDate());
                    m.put("user", schoolService.userSummary(c.getUser(), true));
                    return m;
                })
                .toList();

        List<SchoolDocument.SchoolClassItem> classes = school.getClasses() != null ? school.getClasses() : List.of();

        Map<String, Object> schoolInfo = new LinkedHashMap<>();
        schoolInfo.put("_id", school.getId());
        schoolInfo.put("schoolId", school.getSchoolId());
        schoolInfo.put("schoolName", school.getSchoolName());
        schoolInfo.put("admin", schoolService.userSummary(school.getAdminId(), false));
        schoolInfo.put("createdAt", school.getCreatedAt());
        schoolInfo.put("updatedAt", school.getUpdatedAt());

        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("admins", admins.size());
        counts.put("classes", classes.size());
        counts.put("subjects", subjects.size());
        counts.put("teachers", teachers.size());
        counts.put("students", students.size());
        counts.put("notices", notices.size());
        counts.put("complains", complains.size());

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("school", schoolInfo);
        payload.put("counts", counts);
        payload.put("admins", admins);
        payload.put("classes", classes);
        payload.put("subjects", subjects);
        payload.put("teachers", teachers);
        payload.put("students", students);
        payload.put("notices", notices);
        payload.put("complains", complains);
        return ResponseEntity.ok(payload);
    }

    @GetMapping("/SuperAdmin/Permissions")
    public ResponseEntity<?> listAdminPermissions() {
        List<UserDocument> admins = userRepository.findByRole("Admin");
        List<Map<String, Object>> requests = new ArrayList<>();
        int pending = 0;
        int approved = 0;
        int rejected = 0;

        for (UserDocument admin : admins) {
            String status = admin.getApprovalStatus();
            if (status == null || status.isBlank()) {
                status = "Approved";
            }
            if ("Pending".equalsIgnoreCase(status)) pending++;
            else if ("Rejected".equalsIgnoreCase(status)) rejected++;
            else approved++;

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("_id", admin.getId());
            row.put("name", admin.getName());
            row.put("email", admin.getEmail());
            row.put("schoolName", admin.getSchoolName());
            row.put("schoolId", admin.getSchoolId() != null ? admin.getSchoolId() : admin.getSchool());
            row.put("approvalStatus", status);
            row.put("rejectionReason", admin.getRejectionReason());
            row.put("reviewedAt", admin.getReviewedAt());
            row.put("createdAt", admin.getCreatedAt());
            requests.add(row);
        }

        requests.sort((a, b) -> {
            String sa = String.valueOf(a.get("approvalStatus"));
            String sb = String.valueOf(b.get("approvalStatus"));
            int pa = "Pending".equalsIgnoreCase(sa) ? 0 : 1;
            int pb = "Pending".equalsIgnoreCase(sb) ? 0 : 1;
            if (pa != pb) return Integer.compare(pa, pb);
            Instant ia = a.get("createdAt") instanceof Instant ? (Instant) a.get("createdAt") : Instant.EPOCH;
            Instant ib = b.get("createdAt") instanceof Instant ? (Instant) b.get("createdAt") : Instant.EPOCH;
            return ib.compareTo(ia);
        });

        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("pending", pending);
        counts.put("approved", approved);
        counts.put("rejected", rejected);
        counts.put("all", requests.size());

        return ResponseEntity.ok(Map.of("counts", counts, "requests", requests));
    }

    @PutMapping("/SuperAdmin/Permissions/{id}/Approve")
    public ResponseEntity<?> approveAdmin(@PathVariable String id) {
        Optional<UserDocument> opt = userRepository.findById(id)
                .filter(u -> "Admin".equals(u.getRole()));
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Admin request not found"));
        }

        UserDocument admin = opt.get();
        Instant now = Instant.now();
        admin.setApprovalStatus("Approved");
        admin.setRejectionReason(null);
        admin.setReviewedAt(now);
        admin.setUpdatedAt(now);
        userRepository.save(admin);

        return ResponseEntity.ok(Map.of(
                "_id", admin.getId(),
                "approvalStatus", "Approved",
                "message", "Admin approved successfully"
        ));
    }

    @PutMapping("/SuperAdmin/Permissions/{id}/Reject")
    public ResponseEntity<?> rejectAdmin(
            @PathVariable String id,
            @RequestBody(required = false) Map<String, Object> body
    ) {
        String reason = body != null ? SchoolService.firstNonBlank(body, "reason", "rejectionReason") : null;
        if (reason == null) {
            return ResponseEntity.ok(Map.of("message", "Rejection reason is required"));
        }

        Optional<UserDocument> opt = userRepository.findById(id)
                .filter(u -> "Admin".equals(u.getRole()));
        if (opt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Admin request not found"));
        }

        UserDocument admin = opt.get();
        Instant now = Instant.now();
        admin.setApprovalStatus("Rejected");
        admin.setRejectionReason(reason);
        admin.setReviewedAt(now);
        admin.setUpdatedAt(now);
        userRepository.save(admin);

        return ResponseEntity.ok(Map.of(
                "_id", admin.getId(),
                "approvalStatus", "Rejected",
                "rejectionReason", reason,
                "message", "Admin registration rejected"
        ));
    }

    @GetMapping("/SuperAdmin/Complains")
    public ResponseEntity<?> listAllComplains() {
        List<ComplainDocument> list = complainRepository.findAll();
        List<Map<String, Object>> rows = new ArrayList<>();
        for (ComplainDocument c : list) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("_id", c.getId());
            m.put("complaint", c.getComplaint());
            m.put("date", c.getDate());
            m.put("user", schoolService.userSummary(c.getUser(), true));
            m.put("school", schoolService.schoolSummary(c.getSchool()));
            rows.add(m);
        }
        return ResponseEntity.ok(rows);
    }

    @GetMapping("/SuperAdmin/Notices")
    public ResponseEntity<?> listAllNotices() {
        List<NoticeDocument> list = noticeRepository.findAll();
        List<Map<String, Object>> rows = new ArrayList<>();
        for (NoticeDocument n : list) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("_id", n.getId());
            m.put("title", n.getTitle());
            m.put("details", n.getDetails());
            m.put("date", n.getDate());
            m.put("school", schoolService.schoolSummary(n.getSchool()));
            rows.add(m);
        }
        return ResponseEntity.ok(rows);
    }
}
