package com.campusconnect.dto.request;

import jakarta.validation.constraints.NotBlank;

public record AnnouncementRequest(
    @NotBlank String title,
    @NotBlank String content,
    StudentFilterRequest targetFilter   // Null = broadcast to all students
) {}
