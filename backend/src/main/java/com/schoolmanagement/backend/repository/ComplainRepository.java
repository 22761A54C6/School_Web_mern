package com.schoolmanagement.backend.repository;

import com.schoolmanagement.backend.model.ComplainDocument;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ComplainRepository extends MongoRepository<ComplainDocument, String> {
    List<ComplainDocument> findBySchool(String school);
    long deleteBySchool(String school);
}
