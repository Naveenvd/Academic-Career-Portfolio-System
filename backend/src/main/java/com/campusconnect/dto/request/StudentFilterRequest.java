package com.campusconnect.dto.request;

import java.util.List;

/**
 * Advanced filter criteria for searching students.
 * All fields are optional — only non-null fields are applied.
 */
public record StudentFilterRequest(
    String name,                     // partial match on firstName or lastName
    String department,
    String degree,
    String location,                 // partial match on currentLocation or nativeLocation
    Double minCgpa,
    Double maxCgpa,
    Double minTenthPercentage,
    Double minTwelfthPercentage,
    Integer minAge,
    Integer maxAge,
    List<String> skills,             // Must have ALL listed skills
    List<String> certifications,     // Must have ANY listed cert name (partial match)
    String internshipRole,           // partial match on internship role
    Integer graduationYearFrom,
    Integer graduationYearTo
) {}
