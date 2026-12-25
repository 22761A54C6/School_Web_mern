package com.schoolmanagement.backend.model;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Document(collection = "schools")
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SchoolDocument {

    @Id
    @JsonProperty("_id")
    private String id = UUID.randomUUID().toString();

    @Indexed(unique = true)
    private String schoolId;

    @Indexed(unique = true)
    private String schoolName;

    private String adminId;

    private RolesInfo roles = new RolesInfo();

    private List<SchoolClassItem> classes = new ArrayList<>();

    private StudentRulesConfig studentRules = new StudentRulesConfig();

    private List<CalendarEventItem> academicCalendar = new ArrayList<>();

    private Instant createdAt;
    private Instant updatedAt;

    public static class RolesInfo {
        private List<String> admins = new ArrayList<>();
        private List<String> teachers = new ArrayList<>();
        private List<String> students = new ArrayList<>();

        public List<String> getAdmins() { return admins; }
        public void setAdmins(List<String> admins) { this.admins = admins != null ? admins : new ArrayList<>(); }
        public List<String> getTeachers() { return teachers; }
        public void setTeachers(List<String> teachers) { this.teachers = teachers != null ? teachers : new ArrayList<>(); }
        public List<String> getStudents() { return students; }
        public void setStudents(List<String> students) { this.students = students != null ? students : new ArrayList<>(); }
    }

    public static class SubjectAllocationItem {
        private String subject;
        private String teacher;
        private String sections;
        private String periodsPerWeek;

        public String getSubject() { return subject; }
        public void setSubject(String subject) { this.subject = subject; }
        public String getTeacher() { return teacher; }
        public void setTeacher(String teacher) { this.teacher = teacher; }
        public String getSections() { return sections; }
        public void setSections(String sections) { this.sections = sections; }
        public String getPeriodsPerWeek() { return periodsPerWeek; }
        public void setPeriodsPerWeek(String periodsPerWeek) { this.periodsPerWeek = periodsPerWeek; }
    }

    public static class FeeRuleItem {
        private String feeType;
        private String amount;
        private String frequency;
        private String dueDate;

        public String getFeeType() { return feeType; }
        public void setFeeType(String feeType) { this.feeType = feeType; }
        public String getAmount() { return amount; }
        public void setAmount(String amount) { this.amount = amount; }
        public String getFrequency() { return frequency; }
        public void setFrequency(String frequency) { this.frequency = frequency; }
        public String getDueDate() { return dueDate; }
        public void setDueDate(String dueDate) { this.dueDate = dueDate; }
    }

    public static class OtherStaffItem {
        private String role;
        private String staffMember;

        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public String getStaffMember() { return staffMember; }
        public void setStaffMember(String staffMember) { this.staffMember = staffMember; }
    }

    public static class SchoolClassItem {
        @Field("_id")
        @JsonProperty("_id")
        private String id = UUID.randomUUID().toString();
        private String sclassName;

        private String gradeName;
        private String section;
        private String academicYear;
        private String medium;
        private String capacity;
        private String room;
        private String classTeacher;
        private List<SubjectAllocationItem> subjectAllocations = new ArrayList<>();
        private List<FeeRuleItem> feeStructure = new ArrayList<>();
        private List<OtherStaffItem> otherStaff = new ArrayList<>();

        public SchoolClassItem() {}

        public SchoolClassItem(String id, String sclassName) {
            this.id = id;
            this.sclassName = sclassName;
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getSclassName() { return sclassName; }
        public void setSclassName(String sclassName) { this.sclassName = sclassName; }
        public String getGradeName() { return gradeName; }
        public void setGradeName(String gradeName) { this.gradeName = gradeName; }
        public String getSection() { return section; }
        public void setSection(String section) { this.section = section; }
        public String getAcademicYear() { return academicYear; }
        public void setAcademicYear(String academicYear) { this.academicYear = academicYear; }
        public String getMedium() { return medium; }
        public void setMedium(String medium) { this.medium = medium; }
        public String getCapacity() { return capacity; }
        public void setCapacity(String capacity) { this.capacity = capacity; }
        public String getRoom() { return room; }
        public void setRoom(String room) { this.room = room; }
        public String getClassTeacher() { return classTeacher; }
        public void setClassTeacher(String classTeacher) { this.classTeacher = classTeacher; }
        public List<SubjectAllocationItem> getSubjectAllocations() { return subjectAllocations != null ? subjectAllocations : new ArrayList<>(); }
        public void setSubjectAllocations(List<SubjectAllocationItem> subjectAllocations) { this.subjectAllocations = subjectAllocations != null ? subjectAllocations : new ArrayList<>(); }
        public List<FeeRuleItem> getFeeStructure() { return feeStructure != null ? feeStructure : new ArrayList<>(); }
        public void setFeeStructure(List<FeeRuleItem> feeStructure) { this.feeStructure = feeStructure != null ? feeStructure : new ArrayList<>(); }
        public List<OtherStaffItem> getOtherStaff() { return otherStaff != null ? otherStaff : new ArrayList<>(); }
        public void setOtherStaff(List<OtherStaffItem> otherStaff) { this.otherStaff = otherStaff != null ? otherStaff : new ArrayList<>(); }
    }

    public static class CalendarEventItem {
        @Field("_id")
        @JsonProperty("_id")
        private String id = UUID.randomUUID().toString();
        private String date;
        private String title;
        // Holiday | Half-Day | Exam | Event
        private String type = "Event";
        private String notes;

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }

    public static class StudentRulesConfig {
        // Student rules
        private Integer minAttendancePct = 75;
        private Integer maxUniformWarnings = 3;
        private String uniformPolicy = "Complete neat school uniform on all instructional days. Missing uniform or ID card incurs a warning.";
        private String disciplinePolicy = "Maintain respectful classroom and campus conduct. Repeated violations escalate to administration review.";
        private String leavePolicy = "Submit leave applications ahead of absence with clear dates and valid reason for Faculty/Admin approval.";
        private Integer minPassMarks = 35;
        private String examPolicy = "Students require minimum 75% attendance and at least pass marks across all enrolled subjects.";

        // Teacher rules
        private String teacherWorkingHours = "08:15 AM – 04:00 PM (Mon – Sat)";
        private String teacherAttendancePolicy = "Faculty must check in by 08:25 AM daily; planned leave requires prior principal notice.";
        private String teacherHolidayPolicy = "Scheduled state/gazetted holidays and notified academic breaks apply per official calendar.";
        private String teacherResponsibilities = "Deliver structured lessons, mark daily attendance, evaluate exams accurately, and mentor assigned students.";

        // Private school rules (Admin governance)
        private String feeRegulations = "Tuition, lab, and term fees are billed transparently per academic term via the campus portal.";
        private String feeIncreasePolicy = "Annual fee revisions follow statutory caps with mandatory 60-day advance notice to parents.";
        private String admissionRegulations = "Transparent age- and merit-based admission with verified documentation and zero hidden charges.";
        private String managementRegulations = "Strict compliance with board accreditation, campus safety audits, and timely grievance resolution.";

        // Student rights
        private String studentRightsPolicy = "Zero physical punishment, zero mental harassment, and zero discrimination of any kind. Every student has the right to a safe, respectful learning environment.";

        // School timings
        private String schoolWorkingDays = "Monday – Saturday";
        private String schoolRegularHours = "08:30 AM – 03:30 PM";
        private String schoolHalfDayHours = "Saturday: 08:30 AM – 12:30 PM";
        private String schoolHolidaySummary = "Sundays, public gazetted holidays, and scheduled term breaks per Academic Calendar.";

        public Integer getMinAttendancePct() { return minAttendancePct != null ? minAttendancePct : 75; }
        public void setMinAttendancePct(Integer minAttendancePct) { this.minAttendancePct = minAttendancePct; }
        public Integer getMaxUniformWarnings() { return maxUniformWarnings != null ? maxUniformWarnings : 3; }
        public void setMaxUniformWarnings(Integer maxUniformWarnings) { this.maxUniformWarnings = maxUniformWarnings; }
        public String getUniformPolicy() { return uniformPolicy; }
        public void setUniformPolicy(String uniformPolicy) { this.uniformPolicy = uniformPolicy; }
        public String getDisciplinePolicy() { return disciplinePolicy; }
        public void setDisciplinePolicy(String disciplinePolicy) { this.disciplinePolicy = disciplinePolicy; }
        public String getLeavePolicy() { return leavePolicy; }
        public void setLeavePolicy(String leavePolicy) { this.leavePolicy = leavePolicy; }
        public Integer getMinPassMarks() { return minPassMarks != null ? minPassMarks : 35; }
        public void setMinPassMarks(Integer minPassMarks) { this.minPassMarks = minPassMarks; }
        public String getExamPolicy() { return examPolicy; }
        public void setExamPolicy(String examPolicy) { this.examPolicy = examPolicy; }

        public String getTeacherWorkingHours() { return teacherWorkingHours; }
        public void setTeacherWorkingHours(String teacherWorkingHours) { this.teacherWorkingHours = teacherWorkingHours; }
        public String getTeacherAttendancePolicy() { return teacherAttendancePolicy; }
        public void setTeacherAttendancePolicy(String teacherAttendancePolicy) { this.teacherAttendancePolicy = teacherAttendancePolicy; }
        public String getTeacherHolidayPolicy() { return teacherHolidayPolicy; }
        public void setTeacherHolidayPolicy(String teacherHolidayPolicy) { this.teacherHolidayPolicy = teacherHolidayPolicy; }
        public String getTeacherResponsibilities() { return teacherResponsibilities; }
        public void setTeacherResponsibilities(String teacherResponsibilities) { this.teacherResponsibilities = teacherResponsibilities; }

        public String getFeeRegulations() { return feeRegulations; }
        public void setFeeRegulations(String feeRegulations) { this.feeRegulations = feeRegulations; }
        public String getFeeIncreasePolicy() { return feeIncreasePolicy; }
        public void setFeeIncreasePolicy(String feeIncreasePolicy) { this.feeIncreasePolicy = feeIncreasePolicy; }
        public String getAdmissionRegulations() { return admissionRegulations; }
        public void setAdmissionRegulations(String admissionRegulations) { this.admissionRegulations = admissionRegulations; }
        public String getManagementRegulations() { return managementRegulations; }
        public void setManagementRegulations(String managementRegulations) { this.managementRegulations = managementRegulations; }

        public String getStudentRightsPolicy() { return studentRightsPolicy; }
        public void setStudentRightsPolicy(String studentRightsPolicy) { this.studentRightsPolicy = studentRightsPolicy; }

        public String getSchoolWorkingDays() { return schoolWorkingDays; }
        public void setSchoolWorkingDays(String schoolWorkingDays) { this.schoolWorkingDays = schoolWorkingDays; }
        public String getSchoolRegularHours() { return schoolRegularHours; }
        public void setSchoolRegularHours(String schoolRegularHours) { this.schoolRegularHours = schoolRegularHours; }
        public String getSchoolHalfDayHours() { return schoolHalfDayHours; }
        public void setSchoolHalfDayHours(String schoolHalfDayHours) { this.schoolHalfDayHours = schoolHalfDayHours; }
        public String getSchoolHolidaySummary() { return schoolHolidaySummary; }
        public void setSchoolHolidaySummary(String schoolHolidaySummary) { this.schoolHolidaySummary = schoolHolidaySummary; }
    }

    public StudentRulesConfig effectiveStudentRules() {
        StudentRulesConfig defaults = new StudentRulesConfig();
        StudentRulesConfig base = studentRules != null ? studentRules : new StudentRulesConfig();
        if (isBlank(base.getUniformPolicy())) base.setUniformPolicy(defaults.getUniformPolicy());
        if (isBlank(base.getDisciplinePolicy())) base.setDisciplinePolicy(defaults.getDisciplinePolicy());
        if (isBlank(base.getLeavePolicy())) base.setLeavePolicy(defaults.getLeavePolicy());
        if (isBlank(base.getExamPolicy())) base.setExamPolicy(defaults.getExamPolicy());
        if (isBlank(base.getTeacherWorkingHours())) base.setTeacherWorkingHours(defaults.getTeacherWorkingHours());
        if (isBlank(base.getTeacherAttendancePolicy())) base.setTeacherAttendancePolicy(defaults.getTeacherAttendancePolicy());
        if (isBlank(base.getTeacherHolidayPolicy())) base.setTeacherHolidayPolicy(defaults.getTeacherHolidayPolicy());
        if (isBlank(base.getTeacherResponsibilities())) base.setTeacherResponsibilities(defaults.getTeacherResponsibilities());
        if (isBlank(base.getFeeRegulations())) base.setFeeRegulations(defaults.getFeeRegulations());
        if (isBlank(base.getFeeIncreasePolicy())) base.setFeeIncreasePolicy(defaults.getFeeIncreasePolicy());
        if (isBlank(base.getAdmissionRegulations())) base.setAdmissionRegulations(defaults.getAdmissionRegulations());
        if (isBlank(base.getManagementRegulations())) base.setManagementRegulations(defaults.getManagementRegulations());
        if (isBlank(base.getStudentRightsPolicy())) base.setStudentRightsPolicy(defaults.getStudentRightsPolicy());
        if (isBlank(base.getSchoolWorkingDays())) base.setSchoolWorkingDays(defaults.getSchoolWorkingDays());
        if (isBlank(base.getSchoolRegularHours())) base.setSchoolRegularHours(defaults.getSchoolRegularHours());
        if (isBlank(base.getSchoolHalfDayHours())) base.setSchoolHalfDayHours(defaults.getSchoolHalfDayHours());
        if (isBlank(base.getSchoolHolidaySummary())) base.setSchoolHolidaySummary(defaults.getSchoolHolidaySummary());
        return base;
    }

    private static boolean isBlank(String val) {
        return val == null || val.isBlank();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getSchoolId() { return schoolId; }
    public void setSchoolId(String schoolId) { this.schoolId = schoolId; }
    public String getSchoolName() { return schoolName; }
    public void setSchoolName(String schoolName) { this.schoolName = schoolName; }
    public String getAdminId() { return adminId; }
    public void setAdminId(String adminId) { this.adminId = adminId; }
    public RolesInfo getRoles() { return roles; }
    public void setRoles(RolesInfo roles) { this.roles = roles != null ? roles : new RolesInfo(); }
    public List<SchoolClassItem> getClasses() { return classes; }
    public void setClasses(List<SchoolClassItem> classes) { this.classes = classes != null ? classes : new ArrayList<>(); }
    public StudentRulesConfig getStudentRules() { return studentRules; }
    public void setStudentRules(StudentRulesConfig studentRules) { this.studentRules = studentRules != null ? studentRules : new StudentRulesConfig(); }
    public List<CalendarEventItem> getAcademicCalendar() { return academicCalendar != null ? academicCalendar : new ArrayList<>(); }
    public void setAcademicCalendar(List<CalendarEventItem> academicCalendar) { this.academicCalendar = academicCalendar != null ? academicCalendar : new ArrayList<>(); }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
