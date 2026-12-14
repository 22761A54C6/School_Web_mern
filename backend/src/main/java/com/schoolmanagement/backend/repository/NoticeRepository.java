package com.schoolmanagement.backend.repository;

import com.schoolmanagement.backend.model.NoticeDocument;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface NoticeRepository extends MongoRepository<NoticeDocument, String> {
    List<NoticeDocument> findBySchool(String school);
    long deleteBySchool(String school);
}
