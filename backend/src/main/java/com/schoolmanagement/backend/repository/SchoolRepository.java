package com.schoolmanagement.backend.repository;

import com.schoolmanagement.backend.model.SchoolDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.Optional;

public interface SchoolRepository extends MongoRepository<SchoolDocument, String> {
    Optional<SchoolDocument> findBySchoolName(String schoolName);
    Optional<SchoolDocument> findBySchoolId(String schoolId);

    @Query("{ $or: [ { '_id': ?0 }, { 'schoolId': ?0 }, { 'adminId': ?0 }, { 'roles.admins': ?0 } ] }")
    Optional<SchoolDocument> resolveByAnyIdentifier(String identifier);

    @Query("{ 'classes._id': ?0 }")
    Optional<SchoolDocument> findByClassId(String classId);
}
