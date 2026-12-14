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

    public static class SchoolClassItem {
        @Field("_id")
        @JsonProperty("_id")
        private String id = UUID.randomUUID().toString();
        private String sclassName;

        public SchoolClassItem() {}

        public SchoolClassItem(String id, String sclassName) {
            this.id = id;
            this.sclassName = sclassName;
        }

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        public String getSclassName() { return sclassName; }
        public void setSclassName(String sclassName) { this.sclassName = sclassName; }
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
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
