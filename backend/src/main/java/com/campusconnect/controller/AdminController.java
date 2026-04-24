package com.campusconnect.controller;

import com.campusconnect.dto.request.*;
import com.campusconnect.dto.response.ApiResponse;
import com.campusconnect.dto.response.ProfileUpdateRequestDto;
import com.campusconnect.dto.response.StudentProfileResponse;
import com.campusconnect.model.Announcement;
import com.campusconnect.model.User;
import com.campusconnect.security.CustomUserDetails;
import com.campusconnect.service.AdminService;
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
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Admin", description = "Placement Officer endpoints")
public class AdminController {

    private final AdminService adminService;

    // ── Student Management ──────────────────────────────────────────────────

    @GetMapping("/students")
    @Operation(summary = "List/filter students with advanced criteria")
    public ResponseEntity<ApiResponse<Page<StudentProfileResponse>>> getStudents(
            StudentFilterRequest filter,
            @PageableDefault(size = 20, sort = "cgpa") Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getStudents(filter, pageable)));
    }

    @GetMapping("/students/{id}")
    @Operation(summary = "Get specific student profile")
    public ResponseEntity<ApiResponse<StudentProfileResponse>> getStudent(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getStudent(id)));
    }

    // ── Profile Update Request Workflow ─────────────────────────────────────

    @GetMapping("/update-requests")
    @Operation(summary = "Get all pending profile update requests")
    public ResponseEntity<ApiResponse<Page<ProfileUpdateRequestDto>>> getPendingRequests(
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getPendingRequests(pageable)));
    }

    @PatchMapping("/update-requests/{id}/approve")
    @Operation(summary = "Approve a student's profile update request")
    public ResponseEntity<ApiResponse<Void>> approve(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        adminService.approveRequest(id, currentUser.getUserId());
        return ResponseEntity.ok(ApiResponse.ok("Request approved and profile updated", null));
    }

    @PatchMapping("/update-requests/{id}/reject")
    @Operation(summary = "Reject a student's profile update request with feedback")
    public ResponseEntity<ApiResponse<Void>> reject(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails currentUser,
            @RequestParam String feedback) {
        adminService.rejectRequest(id, currentUser.getUserId(), feedback);
        return ResponseEntity.ok(ApiResponse.ok("Request rejected", null));
    }

    // ── Announcements ────────────────────────────────────────────────────────

    @PostMapping("/announcements")
    @Operation(summary = "Create announcement (optionally targeted with filters)")
    public ResponseEntity<ApiResponse<Announcement>> createAnnouncement(
            @Valid @RequestBody AnnouncementRequest req,
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("Announcement created",
                adminService.createAnnouncement(req, currentUser.getUserId())));
    }

    // ── Messaging ────────────────────────────────────────────────────────────

    @PostMapping("/messages/feedback")
    @Operation(summary = "Send improvement feedback message to a student")
    public ResponseEntity<ApiResponse<Void>> sendFeedback(
            @RequestParam Long studentUserId,
            @RequestParam String message,
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        adminService.sendFeedback(studentUserId, message, currentUser.getUserId());
        return ResponseEntity.ok(ApiResponse.ok("Feedback sent", null));
    }

    // ── HR Management ────────────────────────────────────────────────────────

    @PostMapping("/hrs")
    @Operation(summary = "Create an HR account")
    public ResponseEntity<ApiResponse<User>> createHr(
            @Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.ok("HR account created", adminService.createHr(req)));
    }

    @GetMapping("/hrs")
    @Operation(summary = "List all HR accounts")
    public ResponseEntity<ApiResponse<List<User>>> getHrs() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getHrList()));
    }

    @DeleteMapping("/users/{id}")
    @Operation(summary = "Deactivate a user account")
    public ResponseEntity<ApiResponse<Void>> deactivateUser(@PathVariable Long id) {
        adminService.deactivateUser(id);
        return ResponseEntity.ok(ApiResponse.ok("User deactivated", null));
    }

    // ── Dashboard ────────────────────────────────────────────────────────────

    @GetMapping("/dashboard/stats")
    @Operation(summary = "Admin dashboard statistics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStats() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getDashboardStats()));
    }
}
