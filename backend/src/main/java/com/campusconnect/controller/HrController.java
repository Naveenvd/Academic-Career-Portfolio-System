package com.campusconnect.controller;

import com.campusconnect.dto.request.AnnouncementRequest;
import com.campusconnect.dto.request.InterviewRequest;
import com.campusconnect.dto.request.StudentFilterRequest;
import com.campusconnect.dto.response.ApiResponse;
import com.campusconnect.dto.response.StudentProfileResponse;
import com.campusconnect.model.Announcement;
import com.campusconnect.model.Interview;
import com.campusconnect.security.CustomUserDetails;
import com.campusconnect.service.HrService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/hr")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('HR','ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "HR", description = "HR/Recruiter endpoints")
public class HrController {

    private final HrService hrService;

    // ── Student Browsing ──────────────────────────────────────────────────────

    @GetMapping("/students")
    @Operation(summary = "Browse and filter student profiles")
    public ResponseEntity<ApiResponse<Page<StudentProfileResponse>>> getStudents(
            StudentFilterRequest filter,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(hrService.getStudents(filter, pageable)));
    }

    @GetMapping("/students/{id}")
    @Operation(summary = "View specific student profile")
    public ResponseEntity<ApiResponse<StudentProfileResponse>> getStudent(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(hrService.getStudentProfile(id)));
    }

    // ── Announcements ─────────────────────────────────────────────────────────

    @PostMapping("/announcements")
    @Operation(summary = "Post an announcement")
    public ResponseEntity<ApiResponse<Announcement>> announce(
            @Valid @RequestBody AnnouncementRequest req,
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Announcement posted",
                hrService.createAnnouncement(req, currentUser.getUserId())));
    }

    // ── Interviews ────────────────────────────────────────────────────────────

    @PostMapping("/interviews")
    @Operation(summary = "Schedule an interview and invite students")
    public ResponseEntity<ApiResponse<Interview>> schedule(
            @Valid @RequestBody InterviewRequest req,
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Interview scheduled",
                hrService.scheduleInterview(req, currentUser.getUserId())));
    }

    @GetMapping("/interviews")
    @Operation(summary = "List my interviews")
    public ResponseEntity<ApiResponse<Page<Interview>>> getMyInterviews(
            @AuthenticationPrincipal CustomUserDetails currentUser,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(
            hrService.getMyInterviews(currentUser.getUserId(), pageable)));
    }

    @PostMapping("/interviews/{id}/invite")
    @Operation(summary = "Invite additional students to an interview")
    public ResponseEntity<ApiResponse<Void>> invite(
            @PathVariable Long id,
            @RequestBody List<Long> studentIds,
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        hrService.inviteStudents(id, studentIds, currentUser.getUserId());
        return ResponseEntity.ok(ApiResponse.ok("Students invited", null));
    }

    // ── Dashboard ─────────────────────────────────────────────────────────────

    @GetMapping("/dashboard/stats")
    @Operation(summary = "HR dashboard statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStats(
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(
            hrService.getDashboardStats(currentUser.getUserId())));
    }
}
