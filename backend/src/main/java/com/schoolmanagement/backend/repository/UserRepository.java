package com.schoolmanagement.backend.repository;

import com.schoolmanagement.backend.model.UserDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends MongoRepository<UserDocument, String> {
    Optional<UserDocument> findByEmail(String email);
    Optional<UserDocument> findByEmailAndRole(String email, String role);
    Optional<UserDocument> findBySchoolNameAndRole(String schoolName, String role);

    List<UserDocument> findBySchoolAndRole(String school, String role);
    List<UserDocument> findByRole(String role);
    List<UserDocument> findBySchool(String school);
    long deleteBySchool(String school);
    List<UserDocument> findBySclassNameAndRole(String sclassName, String role);
    List<UserDocument> findByTeachSclassAndRole(String teachSclass, String role);

    Optional<UserDocument> findByRollNumAndSchoolAndSclassNameAndRole(
            Integer rollNum, String school, String sclassName, String role
    );

    @Query("{ 'role': 'Student', 'rollNum': ?0, $or: [ { 'school': ?1 }, { 'schoolId': ?1 } ] }")
    List<UserDocument> findStudentsByRollNumAndSchool(Integer rollNum, String schoolOrSchoolId);

    List<UserDocument> findByRollNumAndRole(Integer rollNum, String role);
}
