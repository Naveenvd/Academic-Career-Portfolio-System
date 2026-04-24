package com.campusconnect.repository;

import com.campusconnect.model.StudentProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface StudentProfileRepository
        extends JpaRepository<StudentProfile, Long>, JpaSpecificationExecutor<StudentProfile> {

    Optional<StudentProfile> findByUserId(Long userId);

    boolean existsByUserId(Long userId);

    @Query("""
        SELECT COUNT(s) FROM StudentProfile s
        WHERE s.approved = true
        """)
    long countApproved();

    @Query("""
        SELECT s FROM StudentProfile s
        LEFT JOIN FETCH s.skills
        LEFT JOIN FETCH s.certifications
        LEFT JOIN FETCH s.internships
        LEFT JOIN FETCH s.projects
        LEFT JOIN FETCH s.platformLinks
        WHERE s.user.id = :userId
        """)
    Optional<StudentProfile> findByUserIdWithDetails(@Param("userId") Long userId);
}
