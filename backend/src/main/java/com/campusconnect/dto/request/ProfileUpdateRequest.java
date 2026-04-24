package com.campusconnect.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.List;

public record ProfileUpdateRequest(
    @Valid PersonalInfo personalInfo,
    @Valid AcademicInfo academicInfo,
    @Valid TechnicalPursuits technicalPursuits,
    @Valid PlatformLinksDto platformLinks
) {

    public record PersonalInfo(
        @NotBlank String firstName,
        @NotBlank String lastName,
        @Past LocalDate dob,
        @Pattern(regexp = "^[0-9]{10}$", message = "Phone must be 10 digits") String phone,
        String nativeLocation,
        String currentLocation
    ) {}

    public record AcademicInfo(
        @Valid SchoolDetails tenth,
        @Valid SchoolDetails twelfth,
        @Valid CollegeDetails college
    ) {}

    public record SchoolDetails(
        @NotBlank String school,
        String location,
        @DecimalMin("0.0") @DecimalMax("100.0") Double percentage
    ) {}

    public record CollegeDetails(
        @NotBlank String name,
        String location,
        @DecimalMin("0.0") @DecimalMax("10.0") Double cgpa,
        String degree,
        String department,
        @Min(2000) @Max(2050) Integer startYear,
        @Min(2000) @Max(2060) Integer endYear
    ) {}

    public record TechnicalPursuits(
        List<@NotBlank String> skills,
        List<@Valid CertificationDto> certifications,
        List<@Valid InternshipDto> internships
    ) {}

    public record CertificationDto(
        @NotBlank String name,
        @org.hibernate.validator.constraints.URL String verificationUrl
    ) {}

    public record InternshipDto(
        @NotBlank String companyName,
        String role,
        String duration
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
