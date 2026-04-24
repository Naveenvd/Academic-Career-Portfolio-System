package com.campusconnect.repository;

import com.campusconnect.model.ProfileUpdateRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProfileUpdateRequestRepository extends JpaRepository<ProfileUpdateRequest, Long> {
    Page<ProfileUpdateRequest> findByStatus(ProfileUpdateRequest.Status status, Pageable pageable);
    List<ProfileUpdateRequest> findByProfileIdOrderBySubmittedAtDesc(Long profileId);
    boolean existsByProfileIdAndStatus(Long profileId, ProfileUpdateRequest.Status status);
}
