package com.schoolmanagement.backend.repository;

import com.schoolmanagement.backend.model.FeeInvoiceDocument;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface FeeInvoiceRepository extends MongoRepository<FeeInvoiceDocument, String> {
    List<FeeInvoiceDocument> findBySchool(String school);
    List<FeeInvoiceDocument> findByStudentId(String studentId);
    long deleteBySchool(String school);
    long deleteByStudentId(String studentId);
}
