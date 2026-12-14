package com.schoolmanagement.backend.model;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.UUID;

@Document(collection = "notices")
@JsonInclude(JsonInclude.Include.NON_NULL)
public class NoticeDocument {

    @Id
    @JsonProperty("_id")
    private String id = UUID.randomUUID().toString();

    private String title;
    private String details;
    private Instant date;
    private String school;

    private Instant createdAt;
    private Instant updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDetails() { return details; }
    public void setDetails(String details) { this.details = details; }
    public Instant getDate() { return date; }
    public void setDate(Instant date) { this.date = date; }
    public String getSchool() { return school; }
    public void setSchool(String school) { this.school = school; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
