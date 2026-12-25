package com.schoolmanagement.backend.service;

import com.schoolmanagement.backend.model.SchoolDocument;
import com.schoolmanagement.backend.model.SubjectDocument;
import com.schoolmanagement.backend.model.UserDocument;
import com.schoolmanagement.backend.repository.SchoolRepository;
import com.schoolmanagement.backend.repository.SubjectRepository;
import com.schoolmanagement.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.*;

@Service
public class SchoolService {

    private final SchoolRepository schoolRepository;
    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;

    public SchoolService(
            SchoolRepository schoolRepository,
            UserRepository userRepository,
            SubjectRepository subjectRepository
    ) {
        this.schoolRepository = schoolRepository;
        this.userRepository = userRepository;
        this.subjectRepository = subjectRepository;
    }

    public Optional<SchoolDocument> resolveSchool(String identifier) {
        if (identifier == null || identifier.isBlank()) {
            return Optional.empty();
        }
        return schoolRepository.resolveByAnyIdentifier(identifier);
    }

    public String resolveSchoolId(String identifier) {
        return resolveSchool(identifier).map(SchoolDocument::getId).orElse(identifier);
    }

    public Map<String, Object> findClassSummary(String classId) {
        if (classId == null || classId.isBlank()) return null;
        return schoolRepository.findByClassId(classId)
                .flatMap(doc -> doc.getClasses().stream()
                        .filter(c -> classId.equals(c.getId()))
                        .findFirst()
                        .map(c -> {
                            Map<String, Object> m = new LinkedHashMap<>();
                            m.put("_id", c.getId());
                            m.put("sclassName", c.getSclassName());
                            return m;
                        }))
                .orElse(null);
    }

    public Map<String, Object> schoolSummary(String schoolId) {
        if (schoolId == null || schoolId.isBlank()) return null;
        return schoolRepository.findById(schoolId).map(s -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("_id", s.getId());
            m.put("schoolId", s.getSchoolId());
            m.put("schoolName", s.getSchoolName());
            return m;
        }).orElse(null);
    }

    public Map<String, Object> userSummary(String userId, boolean includeRoleAndSchoolId) {
        if (userId == null || userId.isBlank()) return null;
        return userRepository.findById(userId).map(u -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("_id", u.getId());
            m.put("name", u.getName());
            if (includeRoleAndSchoolId) {
                m.put("role", u.getRole());
                m.put("schoolId", u.getSchoolId());
            } else {
                if (u.getEmail() != null) m.put("email", u.getEmail());
                if (u.getRollNum() != null) m.put("rollNum", u.getRollNum());
                if (u.getRole() != null) m.put("role", u.getRole());
            }
            return m;
        }).orElse(null);
    }

    public Map<String, Object> subjectSummary(String subjectId, boolean includeSessions) {
        if (subjectId == null || subjectId.isBlank()) return null;
        return subjectRepository.findById(subjectId).map(sub -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("_id", sub.getId());
            m.put("subName", sub.getSubName());
            if (includeSessions) {
                m.put("sessions", sub.getSessions());
            }
            return m;
        }).orElse(null);
    }

    public Map<String, Object> toPopulatedStudent(UserDocument stu, boolean forLogin) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("_id", stu.getId());
        m.put("name", stu.getName());
        if (stu.getFatherName() != null) m.put("fatherName", stu.getFatherName());
        if (stu.getMotherName() != null) m.put("motherName", stu.getMotherName());
        if (stu.getMobileNumber() != null) m.put("mobileNumber", stu.getMobileNumber());
        m.put("rollNum", stu.getRollNum());
        m.put("role", stu.getRole());
        m.put("schoolId", stu.getSchoolId());
        if (stu.getCreatedAt() != null) m.put("createdAt", stu.getCreatedAt());

        Map<String, Object> sch = schoolSummary(stu.getSchool());
        m.put("school", sch != null ? sch : stu.getSchool());

        Map<String, Object> cls = findClassSummary(stu.getSclassName());
        m.put("sclassName", cls != null ? cls : stu.getSclassName());

        if (!forLogin) {
            List<Map<String, Object>> exams = new ArrayList<>();
            for (UserDocument.ExamResultItem er : stu.ensureExamResult()) {
                Map<String, Object> em = new LinkedHashMap<>();
                Map<String, Object> sub = subjectSummary(er.getSubName(), false);
                em.put("subName", sub != null ? sub : er.getSubName());
                em.put("marksObtained", er.getMarksObtained());
                exams.add(em);
            }
            m.put("examResult", exams);

            List<Map<String, Object>> attList = new ArrayList<>();
            for (UserDocument.AttendanceItem att : stu.ensureAttendance()) {
                Map<String, Object> am = new LinkedHashMap<>();
                am.put("date", att.getDate());
                am.put("status", att.getStatus());
                Map<String, Object> sub = subjectSummary(att.getSubName(), true);
                am.put("subName", sub != null ? sub : att.getSubName());
                attList.add(am);
            }
            m.put("attendance", attList);
        }
        return m;
    }

    public Map<String, Object> toPopulatedTeacher(UserDocument teacher) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("_id", teacher.getId());
        m.put("name", teacher.getName());
        m.put("email", teacher.getEmail());
        if (teacher.getMobileNumber() != null) m.put("mobileNumber", teacher.getMobileNumber());
        if (teacher.getAssignedSubjects() != null) m.put("assignedSubjects", teacher.getAssignedSubjects());
        if (teacher.getCreatedAt() != null) m.put("createdAt", teacher.getCreatedAt());
        m.put("role", teacher.getRole());
        m.put("schoolId", teacher.getSchoolId());

        Map<String, Object> sch = schoolSummary(teacher.getSchool());
        m.put("school", sch != null ? sch : teacher.getSchool());

        Map<String, Object> sub = subjectSummary(teacher.getTeachSubject(), true);
        m.put("teachSubject", sub != null ? sub : teacher.getTeachSubject());

        Map<String, Object> cls = findClassSummary(teacher.getTeachSclass());
        m.put("teachSclass", cls != null ? cls : teacher.getTeachSclass());

        m.put("attendance", teacher.getAttendance() != null ? teacher.getAttendance() : List.of());
        return m;
    }

    public Map<String, Object> toPopulatedSchool(SchoolDocument s) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("_id", s.getId());
        m.put("schoolId", s.getSchoolId());
        m.put("schoolName", s.getSchoolName());
        Map<String, Object> adminSummary = userSummary(s.getAdminId(), false);
        m.put("adminId", adminSummary != null ? adminSummary : s.getAdminId());

        Map<String, Object> rolesMap = new LinkedHashMap<>();
        rolesMap.put("admins", s.getRoles().getAdmins().stream().map(id -> userSummary(id, false)).filter(Objects::nonNull).toList());
        rolesMap.put("teachers", s.getRoles().getTeachers().stream().map(id -> userSummary(id, false)).filter(Objects::nonNull).toList());
        rolesMap.put("students", s.getRoles().getStudents().stream().map(id -> userSummary(id, false)).filter(Objects::nonNull).toList());
        m.put("roles", rolesMap);
        m.put("classes", s.getClasses());
        m.put("createdAt", s.getCreatedAt());
        m.put("updatedAt", s.getUpdatedAt());
        return m;
    }

    public static Instant parseInstant(Object value) {
        if (value == null) return Instant.now();
        String str = String.valueOf(value).trim();
        if (str.isEmpty()) return Instant.now();
        try {
            return Instant.parse(str);
        } catch (Exception ignored) {
        }
        try {
            return LocalDate.parse(str.substring(0, Math.min(10, str.length())))
                    .atStartOfDay(ZoneOffset.UTC)
                    .toInstant();
        } catch (Exception ignored) {
            return Instant.now();
        }
    }

    public static String firstNonBlank(Map<String, Object> body, String... keys) {
        for (String key : keys) {
            Object val = body.get(key);
            if (val != null) {
                String s = String.valueOf(val).trim();
                if (!s.isEmpty() && !"null".equalsIgnoreCase(s)) {
                    return s;
                }
            }
        }
        return null;
    }
}
