package com.campusconnect.service;

import com.campusconnect.dto.request.*;
import com.campusconnect.dto.response.StudentProfileResponse;
import com.campusconnect.exception.ResourceNotFoundException;
import com.campusconnect.model.*;
import com.campusconnect.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class HrService {

    private final StudentProfileRepository studentProfileRepository;
    private final InterviewRepository interviewRepository;
    private final UserRepository userRepository;
    private final AnnouncementRepository announcementRepository;
    private final NotificationService notificationService;
    private final StudentService studentService;
    private final AdminService adminService;

    // ── Student Browsing ─────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public Page<StudentProfileResponse> getStudents(StudentFilterRequest filter, Pageable pageable) {
        return studentProfileRepository
            .findAll(StudentProfileSpecification.withFilter(filter), pageable)
            .map(studentService::mapToResponse);
    }

    public StudentProfileResponse getStudentProfile(Long profileId) {
        StudentProfile profile = studentProfileRepository.findById(profileId)
            .orElseThrow(() -> new ResourceNotFoundException("Student profile", profileId));
        return studentService.mapToResponse(profile);
    }

    // ── Announcements ────────────────────────────────────────────────────────

    @Transactional
    public Announcement createAnnouncement(AnnouncementRequest req, Long hrUserId) {
        User hr = userRepository.getReferenceById(hrUserId);
        Announcement announcement = Announcement.builder()
            .title(req.title())
            .content(req.content())
            .createdBy(hr)
            .build();
        announcement = announcementRepository.save(announcement);
        adminService.notifyMatchingStudents(req.targetFilter(), req.title(), req.content());
        return announcement;
    }

    // ── Interview Scheduling ─────────────────────────────────────────────────

    @Transactional
    public Interview scheduleInterview(InterviewRequest req, Long hrUserId) {
        User hr = userRepository.findById(hrUserId)
            .orElseThrow(() -> new ResourceNotFoundException("HR User", hrUserId));

        Interview interview = Interview.builder()
            .hr(hr)
            .title(req.title())
            .description(req.description())
            .scheduledAt(req.scheduledAt())
            .mode(req.mode())
            .venue(req.venue())
            .meetLink(req.meetLink())
            .build();
        interview = interviewRepository.save(interview);

        if (req.studentIds() != null) {
            inviteStudents(interview, req.studentIds());
        }
        return interview;
    }

    @Transactional
    public void inviteStudents(Long interviewId, List<Long> studentIds, Long hrUserId) {
        Interview interview = interviewRepository.findById(interviewId)
            .orElseThrow(() -> new ResourceNotFoundException("Interview", interviewId));
        if (!interview.getHr().getId().equals(hrUserId)) {
            throw new com.campusconnect.exception.BadRequestException("Not authorized for this interview");
        }
        inviteStudents(interview, studentIds);
    }

    private void inviteStudents(Interview interview, List<Long> studentIds) {
        studentIds.forEach(studentId -> {
            User student = userRepository.findById(studentId).orElse(null);
            if (student == null) return;

            InterviewInvitation invitation = InterviewInvitation.builder()
                .interview(interview)
                .student(student)
                .build();
            interview.getInvitations().add(invitation);

            notificationService.notify(
                student,
                "Interview Invitation: " + interview.getTitle(),
                String.format("You have been invited to an interview scheduled on %s. Mode: %s",
                    interview.getScheduledAt(), interview.getMode()),
                Notification.Type.INTERVIEW
            );
        });
        interviewRepository.save(interview);
    }

    public Page<Interview> getMyInterviews(Long hrUserId, Pageable pageable) {
        return interviewRepository.findByHrIdOrderByScheduledAtDesc(hrUserId, pageable);
    }

    public Map<String, Object> getDashboardStats(Long hrUserId) {
        long myInterviews = interviewRepository.findByHrIdOrderByScheduledAtDesc(hrUserId, Pageable.unpaged())
            .getTotalElements();
        long totalStudents = studentProfileRepository.countApproved();
        return Map.of("myInterviews", myInterviews, "totalApprovedStudents", totalStudents);
    }
}
