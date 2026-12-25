package com.schoolmanagement.backend.repository;

import com.schoolmanagement.backend.model.StudentRecordDocument;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface StudentRecordRepository extends MongoRepository<StudentRecordDocument, String> {
    List<StudentRecordDocument> findBySchool(String school);
    List<StudentRecordDocument> findBySchoolAndCategory(String school, String category);
    List<StudentRecordDocument> findByStudentId(String studentId);
    long deleteBySchool(String school);
    long deleteByStudentId(String studentId);
}
