package com.schoolmanagement.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Document(collection = "users")
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UserDocument {

    @Id
    @JsonProperty("_id")
    private String id = UUID.randomUUID().toString();

    private String name;

    @JsonIgnore
    private String password;

    @Transient
    private String token;

    private String role; // Admin, Student, Teacher
    private String school;
    private String schoolId;

    // Admin & Teacher
    private String email;

    // Admin
    private String schoolName;
    private String approvalStatus; // Pending | Approved | Rejected
    private String rejectionReason;
    private Instant reviewedAt;

    // Student
    private Integer rollNum;
    private String sclassName;
    private List<ExamResultItem> examResult;
    private List<AttendanceItem> attendance;

    // Teacher
    private String teachSubject;
    private String teachSclass;

    private Instant createdAt;
    private Instant updatedAt;

    public static class ExamResultItem {
        private String subName;
        private Number marksObtained = 0;

        public String getSubName() { return subName; }
        public void setSubName(String subName) { this.subName = subName; }
        public Number getMarksObtained() { return marksObtained; }
        public void setMarksObtained(Number marksObtained) { this.marksObtained = marksObtained; }
    }

    public static class AttendanceItem {
        private Instant date;
        private String status;
        private String subName;
        private String presentCount;
        private String absentCount;

        public Instant getDate() { return date; }
        public void setDate(Instant date) { this.date = date; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getSubName() { return subName; }
        public void setSubName(String subName) { this.subName = subName; }
        public String getPresentCount() { return presentCount; }
        public void setPresentCount(String presentCount) { this.presentCount = presentCount; }
        public String getAbsentCount() { return absentCount; }
        public void setAbsentCount(String absentCount) { this.absentCount = absentCount; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getSchool() { return school; }
    public void setSchool(String school) { this.school = school; }
    public String getSchoolId() { return schoolId; }
    public void setSchoolId(String schoolId) { this.schoolId = schoolId; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getSchoolName() { return schoolName; }
    public void setSchoolName(String schoolName) { this.schoolName = schoolName; }
    public Integer getRollNum() { return rollNum; }
    public void setRollNum(Integer rollNum) { this.rollNum = rollNum; }
    public String getSclassName() { return sclassName; }
    public void setSclassName(String sclassName) { this.sclassName = sclassName; }
    public List<ExamResultItem> getExamResult() { return examResult; }
    public void setExamResult(List<ExamResultItem> examResult) { this.examResult = examResult; }
    public List<AttendanceItem> getAttendance() { return attendance; }
    public void setAttendance(List<AttendanceItem> attendance) { this.attendance = attendance; }
    public List<ExamResultItem> ensureExamResult() {
        if (examResult == null) examResult = new ArrayList<>();
        return examResult;
    }
    public List<AttendanceItem> ensureAttendance() {
        if (attendance == null) attendance = new ArrayList<>();
        return attendance;
    }
    public String getTeachSubject() { return teachSubject; }
    public void setTeachSubject(String teachSubject) { this.teachSubject = teachSubject; }
    public String getTeachSclass() { return teachSclass; }
    public void setTeachSclass(String teachSclass) { this.teachSclass = teachSclass; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public String getApprovalStatus() { return approvalStatus; }
    public void setApprovalStatus(String approvalStatus) { this.approvalStatus = approvalStatus; }
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
    public Instant getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(Instant reviewedAt) { this.reviewedAt = reviewedAt; }
}
