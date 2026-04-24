package com.campusconnect.dto.response;

import com.campusconnect.model.ProfileUpdateRequest;

import java.time.LocalDateTime;

/**
 * Safe DTO for serialising {@link ProfileUpdateRequest} without triggering
 * Hibernate lazy-initialisation on the nested {@code profile → user} chain.
 */
public record ProfileUpdateRequestDto(
        Long id,
        ProfileUpdateRequest.Status status,
        String requestData,
        String adminFeedback,
        LocalDateTime submittedAt,
        LocalDateTime reviewedAt,
        Long studentProfileId,
        Long studentUserId,
        String studentEmail
) {

    /** Factory method — call inside an active JPA transaction so lazy fields are reachable. */
    public static ProfileUpdateRequestDto from(ProfileUpdateRequest r) {
        return new ProfileUpdateRequestDto(
                r.getId(),
                r.getStatus(),
                r.getRequestData(),
                r.getAdminFeedback(),
                r.getSubmittedAt(),
                r.getReviewedAt(),
                r.getProfile().getId(),
                r.getProfile().getUser().getId(),
                r.getProfile().getUser().getEmail()
        );
    }
}
