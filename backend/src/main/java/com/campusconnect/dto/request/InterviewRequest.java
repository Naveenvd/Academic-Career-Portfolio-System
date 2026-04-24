package com.campusconnect.dto.request;

import com.campusconnect.model.Interview;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.List;

public record InterviewRequest(
    @NotBlank String title,
    String description,
    @NotNull @Future LocalDateTime scheduledAt,
    @NotNull Interview.Mode mode,
    String venue,
    String meetLink,
    List<Long> studentIds
) {}
