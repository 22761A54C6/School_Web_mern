package com.schoolmanagement.backend.model;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.UUID;

@Document(collection = "subjects")
@JsonInclude(JsonInclude.Include.NON_NULL)
public class SubjectDocument {

    @Id
    @JsonProperty("_id")
    private String id = UUID.randomUUID().toString();

    private String subName;
    private String subCode;
    private String sessions;
    private String sclassName;
    private String school;
    private String teacher;

    private Instant createdAt;
    private Instant updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getSubName() { return subName; }
    public void setSubName(String subName) { this.subName = subName; }
    public String getSubCode() { return subCode; }
    public void setSubCode(String subCode) { this.subCode = subCode; }
    public String getSessions() { return sessions; }
    public void setSessions(String sessions) { this.sessions = sessions; }
    public String getSclassName() { return sclassName; }
    public void setSclassName(String sclassName) { this.sclassName = sclassName; }
    public String getSchool() { return school; }
    public void setSchool(String school) { this.school = school; }
    public String getTeacher() { return teacher; }
    public void setTeacher(String teacher) { this.teacher = teacher; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
