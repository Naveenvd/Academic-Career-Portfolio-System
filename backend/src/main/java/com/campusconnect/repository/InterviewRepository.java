package com.campusconnect.repository;

import com.campusconnect.model.Interview;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InterviewRepository extends JpaRepository<Interview, Long> {
    Page<Interview> findByHrIdOrderByScheduledAtDesc(Long hrId, Pageable pageable);
}
