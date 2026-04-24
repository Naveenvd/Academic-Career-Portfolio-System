package com.campusconnect.service;

import com.campusconnect.dto.request.AnnouncementRequest;
import com.campusconnect.dto.request.ProfileUpdatePayload;
import com.campusconnect.dto.request.RegisterRequest;
import com.campusconnect.dto.request.StudentFilterRequest;
import com.campusconnect.dto.response.ProfileUpdateRequestDto;
import com.campusconnect.dto.response.StudentProfileResponse;
import com.campusconnect.exception.BadRequestException;
import com.campusconnect.exception.ResourceNotFoundException;
import com.campusconnect.model.*;
import com.campusconnect.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    private final StudentProfileRepository studentProfileRepository;
    private final ProfileUpdateRequestRepository updateRequestRepository;
    private final AnnouncementRepository announcementRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final StudentService studentService;
    private final ObjectMapper objectMapper;
    private final PasswordEncoder passwordEncoder;

    // ── Student Management ───────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public Page<StudentProfileResponse> getStudents(StudentFilterRequest filter, Pageable pageable) {
        return studentProfileRepository
            .findAll(StudentProfileSpecification.withFilter(filter), pageable)
            .map(studentService::mapToResponse);
    }

    public StudentProfileResponse getStudent(Long profileId) {
        StudentProfile profile = studentProfileRepository.findById(profileId)
            .orElseThrow(() -> new ResourceNotFoundException("Student profile", profileId));
        return studentService.mapToResponse(profile);
    }

    // ── Profile Update Request Workflow ─────────────────────────────────────

    @Transactional(readOnly = true)
    public Page<ProfileUpdateRequestDto> getPendingRequests(Pageable pageable) {
        return updateRequestRepository
                .findByStatus(ProfileUpdateRequest.Status.PENDING, pageable)
                .map(ProfileUpdateRequestDto::from);
    }

    @Transactional
    public void approveRequest(Long requestId, Long adminUserId) {
        ProfileUpdateRequest request = getRequestOrThrow(requestId);
        if (request.getStatus() != ProfileUpdateRequest.Status.PENDING) {
            throw new BadRequestException("Request is not in PENDING state");
        }

        // Explicitly load the managed profile entity — DO NOT use request.getProfile()
        // directly as that returns an uninitialized Hibernate proxy which bypasses
        // dirty-checking and causes changes to silently not persist.
        Long profileId = request.getProfile().getId();
        StudentProfile profile = studentProfileRepository.findById(profileId)
            .orElseThrow(() -> new ResourceNotFoundException("Student profile", profileId));

        try {
            ProfileUpdatePayload updateDto =
                objectMapper.readValue(request.getRequestData(), ProfileUpdatePayload.class);
            studentService.applyUpdateRequest(profile, updateDto);
        } catch (Exception e) {
            throw new BadRequestException("Failed to parse update request data: " + e.getMessage());
        }

        request.setStatus(ProfileUpdateRequest.Status.APPROVED);
        request.setReviewedAt(LocalDateTime.now());
        request.setReviewedBy(userRepository.getReferenceById(adminUserId));
        updateRequestRepository.save(request);

        notificationService.notify(
            profile.getUser(),
            "Profile Update Approved",
            "Your profile update request has been approved and applied.",
            Notification.Type.APPROVAL
        );
    }

    @Transactional
    public void rejectRequest(Long requestId, Long adminUserId, String feedback) {
        ProfileUpdateRequest request = getRequestOrThrow(requestId);
        if (request.getStatus() != ProfileUpdateRequest.Status.PENDING) {
            throw new BadRequestException("Request is not in PENDING state");
        }

        Long profileId = request.getProfile().getId();
        StudentProfile profile = studentProfileRepository.findById(profileId)
            .orElseThrow(() -> new ResourceNotFoundException("Student profile", profileId));

        request.setStatus(ProfileUpdateRequest.Status.REJECTED);
        request.setAdminFeedback(feedback);
        request.setReviewedAt(LocalDateTime.now());
        request.setReviewedBy(userRepository.getReferenceById(adminUserId));
        updateRequestRepository.save(request);

        notificationService.notify(
            profile.getUser(),
            "Profile Update Rejected",
            "Your profile update was rejected. Reason: " + feedback,
            Notification.Type.REJECTION
        );
    }

    // ── Announcements ────────────────────────────────────────────────────────

    @Transactional
    public Announcement createAnnouncement(AnnouncementRequest req, Long adminUserId) {
        User admin = userRepository.getReferenceById(adminUserId);
        String filterJson = null;
        if (req.targetFilter() != null) {
            try { filterJson = objectMapper.writeValueAsString(req.targetFilter()); }
            catch (Exception ignored) {}
        }

        Announcement announcement = Announcement.builder()
            .title(req.title())
            .content(req.content())
            .createdBy(admin)
            .filterJson(filterJson)
            .build();
        announcement = announcementRepository.save(announcement);

        // Notify matching students asynchronously
        notifyMatchingStudents(req.targetFilter(), req.title(), req.content());

        return announcement;
    }

    @Async
    public void notifyMatchingStudents(StudentFilterRequest filter, String title, String content) {
        List<StudentProfile> profiles = studentProfileRepository
            .findAll(StudentProfileSpecification.withFilter(filter));
        profiles.forEach(p -> notificationService.notify(
            p.getUser(), title, content, Notification.Type.ANNOUNCEMENT));
    }

    // ── Feedback to Student ──────────────────────────────────────────────────

    public void sendFeedback(Long studentUserId, String message, Long adminUserId) {
        User student = userRepository.findById(studentUserId)
            .orElseThrow(() -> new ResourceNotFoundException("User", studentUserId));
        notificationService.notify(student, "Feedback from Placement Officer", message,
            Notification.Type.FEEDBACK);
    }

    // ── HR Management ────────────────────────────────────────────────────────

    @Transactional
    public User createHr(RegisterRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            throw new com.campusconnect.exception.ConflictException("Email already in use");
        }
        return userRepository.save(User.builder()
            .email(req.email())
            .password(passwordEncoder.encode(req.password()))
            .role(User.Role.HR)
            .build());
    }

    public List<User> getHrList() {
        return userRepository.findByRole(User.Role.HR);
    }

    @Transactional
    public void deactivateUser(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        user.setActive(false);
        userRepository.save(user);
    }

    // ── Dashboard Stats ──────────────────────────────────────────────────────

    public Map<String, Object> getDashboardStats() {
        long totalStudents = userRepository.findByRole(User.Role.STUDENT).size();
        long approvedProfiles = studentProfileRepository.countApproved();
        long pendingRequests = updateRequestRepository
            .findByStatus(ProfileUpdateRequest.Status.PENDING, Pageable.unpaged()).getTotalElements();
        long totalHrs = userRepository.findByRole(User.Role.HR).size();

        return Map.of(
            "totalStudents", totalStudents,
            "approvedProfiles", approvedProfiles,
            "pendingUpdateRequests", pendingRequests,
            "totalHrs", totalHrs
        );
    }

    private ProfileUpdateRequest getRequestOrThrow(Long id) {
        return updateRequestRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Update request", id));
    }
}
