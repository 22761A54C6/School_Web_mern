package com.schoolmanagement.backend.repository;

import com.schoolmanagement.backend.model.SubjectDocument;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface SubjectRepository extends MongoRepository<SubjectDocument, String> {
    List<SubjectDocument> findBySchool(String school);
    List<SubjectDocument> findBySclassName(String sclassName);
    List<SubjectDocument> findBySclassNameAndTeacherIsNull(String sclassName);
    boolean existsBySubCodeAndSchool(String subCode, String school);
    void deleteBySchool(String school);
    void deleteBySclassName(String sclassName);
}
