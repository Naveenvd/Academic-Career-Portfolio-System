package com.campusconnect.controller;

import com.campusconnect.dto.request.ProfileUpdatePayload;
import com.campusconnect.dto.response.ApiResponse;
import com.campusconnect.dto.response.StudentProfileResponse;
import com.campusconnect.model.Notification;
import com.campusconnect.model.ProfileUpdateRequest;
import com.campusconnect.security.CustomUserDetails;
import com.campusconnect.service.NotificationService;
import com.campusconnect.service.StudentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/student")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Student", description = "Student profile and notification endpoints")
public class StudentController {

    private final StudentService studentService;
    private final NotificationService notificationService;

    @GetMapping("/profile")
    @Operation(summary = "Get logged-in student's profile")
    public ResponseEntity<ApiResponse<StudentProfileResponse>> getProfile(
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.getProfile(currentUser.getUserId())));
    }

    @PostMapping(value = "/profile/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload or replace profile photo (JPEG / PNG / WebP, max 5 MB)")
    public ResponseEntity<ApiResponse<String>> uploadPhoto(
            @AuthenticationPrincipal CustomUserDetails currentUser,
            @RequestParam("file") MultipartFile file) {
        String url = studentService.uploadProfilePhoto(currentUser.getUserId(), file);
        return ResponseEntity.ok(ApiResponse.ok("Profile photo updated", url));
    }

    @PostMapping("/profile/update-request")
    @Operation(summary = "Submit profile update for admin approval")
    public ResponseEntity<ApiResponse<Void>> submitUpdateRequest(
            @AuthenticationPrincipal CustomUserDetails currentUser,
            @Valid @RequestBody ProfileUpdatePayload request) {
        studentService.submitUpdateRequest(currentUser.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.ok("Update request submitted. Awaiting admin approval.", null));
    }

    @GetMapping("/profile/update-requests")
    @Operation(summary = "Get own update request history")
    public ResponseEntity<ApiResponse<List<ProfileUpdateRequest>>> getUpdateHistory(
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(
            studentService.getUpdateRequestHistory(currentUser.getUserId())));
    }

    @GetMapping("/notifications")
    @Operation(summary = "Get notifications for logged-in student")
    public ResponseEntity<ApiResponse<Page<Notification>>> getNotifications(
            @AuthenticationPrincipal CustomUserDetails currentUser,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.ok(
            notificationService.getNotifications(currentUser.getUserId(), pageable)));
    }

    @GetMapping("/notifications/unread-count")
    public ResponseEntity<ApiResponse<Long>> getUnreadCount(
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(
            notificationService.getUnreadCount(currentUser.getUserId())));
    }

    @PatchMapping("/notifications/{id}/read")
    @Operation(summary = "Mark a notification as read")
    public ResponseEntity<ApiResponse<Void>> markRead(
            @AuthenticationPrincipal CustomUserDetails currentUser,
            @PathVariable Long id) {
        notificationService.markAsRead(id, currentUser.getUserId());
        return ResponseEntity.ok(ApiResponse.ok("Notification marked as read", null));
    }

    @PatchMapping("/notifications/read-all")
    @Operation(summary = "Mark all notifications as read")
    public ResponseEntity<ApiResponse<Void>> markAllRead(
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        notificationService.markAllAsRead(currentUser.getUserId());
        return ResponseEntity.ok(ApiResponse.ok("All notifications marked as read", null));
    }
}
