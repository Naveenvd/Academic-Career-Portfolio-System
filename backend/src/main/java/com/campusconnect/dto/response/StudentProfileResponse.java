package com.campusconnect.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record StudentProfileResponse(
    Long id,
    Long userId,
    String email,
    // Personal
    String firstName,
    String lastName,
    LocalDate dob,
    Integer age,
    String phone,
    String nativeLocation,
    String currentLocation,
    String profileImage,
    // 10th
    String tenthSchool,
    String tenthLocation,
    Double tenthPercentage,
    // 12th
    String twelfthSchool,
    String twelfthLocation,
    Double twelfthPercentage,
    // College
    String collegeName,
    String collegeLocation,
    String degree,
    String department,
    Double cgpa,
    Integer startYear,
    Integer endYear,
    // Technical
    List<String> skills,
    List<CertificationDto> certifications,
    List<InternshipDto> internships,
    List<ProjectDto> projects,
    PlatformLinksDto platformLinks,
    boolean approved,
    LocalDateTime updatedAt
) {
    public record CertificationDto(String certName, String verificationUrl) {}
    public record InternshipDto(String companyName, String role, String duration) {}
    public record ProjectDto(String projectName, String githubUrl, String hostedUrl, String description) {}
    public record PlatformLinksDto(
        String github, String leetcode, String gfg,
        String hackerrank, String codechef, String codeforces
    ) {}
}
