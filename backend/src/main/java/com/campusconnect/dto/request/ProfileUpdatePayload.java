package com.campusconnect.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;

/**
 * DTO submitted by a student when requesting a profile update.
 * All string fields are optional (no @NotBlank) — this is a partial-update
 * workflow; the admin reviews and applies only the provided fields.
 */
public record ProfileUpdatePayload(
    @Valid PersonalInfo personalInfo,
    @Valid AcademicInfo academicInfo,
    @Valid TechnicalPursuits technicalPursuits,
    @Valid PlatformLinksDto platformLinks
) {

    public record PersonalInfo(
        String firstName,
        String lastName,
        @Past LocalDate dob,
        @Pattern(regexp = "^[0-9]{10}$|^$", message = "Phone must be 10 digits") String phone,
        String nativeLocation,
        String currentLocation
    ) {}

    public record AcademicInfo(
        @Valid SchoolDetails tenth,
        @Valid SchoolDetails twelfth,
        @Valid CollegeDetails college
    ) {}

    public record SchoolDetails(
        String school,
        String location,
        @DecimalMin("0.0") @DecimalMax("100.0") Double percentage
    ) {}

    public record CollegeDetails(
        String name,
        String location,
        @DecimalMin("0.0") @DecimalMax("10.0") Double cgpa,
        String degree,
        String department,
        @Min(2000) @Max(2050) Integer startYear,
        @Min(2000) @Max(2060) Integer endYear
    ) {}

    public record TechnicalPursuits(
        List<String> skills,
        List<@Valid CertificationDto> certifications,
        List<@Valid InternshipDto> internships,
        List<@Valid ProjectDto> projects
    ) {}

    public record CertificationDto(
        String name,
        @org.hibernate.validator.constraints.URL String verificationUrl
    ) {}

    public record InternshipDto(
        String companyName,
        String role,
        String duration
    ) {}

    public record ProjectDto(
        @NotBlank String projectName,
        @org.hibernate.validator.constraints.URL String githubUrl,
        @org.hibernate.validator.constraints.URL String hostedUrl,
        String description
    ) {}

    public record PlatformLinksDto(
        @org.hibernate.validator.constraints.URL String github,
        @org.hibernate.validator.constraints.URL String leetcode,
        @org.hibernate.validator.constraints.URL String gfg,
        @org.hibernate.validator.constraints.URL String hackerrank,
        @org.hibernate.validator.constraints.URL String codechef,
        @org.hibernate.validator.constraints.URL String codeforces
    ) {}
}
