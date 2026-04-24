package com.campusconnect.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "student_profiles")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class StudentProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", unique = true, nullable = false)
    private User user;

    // ── Personal Info ────────────────────────────────────────────
    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    private LocalDate dob;
    private Integer age;
    private String phone;

    @Column(name = "native_location")
    private String nativeLocation;

    @Column(name = "current_location")
    private String currentLocation;

    @Column(name = "profile_image")
    private String profileImage;

    // ── 10th Details ─────────────────────────────────────────────
    @Column(name = "tenth_school")
    private String tenthSchool;

    @Column(name = "tenth_location")
    private String tenthLocation;

    @Column(name = "tenth_percentage")
    private Double tenthPercentage;

    // ── 12th Details ─────────────────────────────────────────────
    @Column(name = "twelfth_school")
    private String twelfthSchool;

    @Column(name = "twelfth_location")
    private String twelfthLocation;

    @Column(name = "twelfth_percentage")
    private Double twelfthPercentage;

    // ── College Details ──────────────────────────────────────────
    @Column(name = "college_name")
    private String collegeName;

    @Column(name = "college_location")
    private String collegeLocation;

    private String degree;
    private String department;
    private Double cgpa;

    @Column(name = "start_year")
    private Integer startYear;

    @Column(name = "end_year")
    private Integer endYear;

    // ── Status ───────────────────────────────────────────────────
    @Column(name = "is_approved")
    @Builder.Default
    private boolean approved = false;

    // ── Relationships ────────────────────────────────────────────
    @OneToMany(mappedBy = "profile", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private Set<Skill> skills = new LinkedHashSet<>();

    @OneToMany(mappedBy = "profile", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private Set<Certification> certifications = new LinkedHashSet<>();

    @OneToMany(mappedBy = "profile", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private Set<Internship> internships = new LinkedHashSet<>();

    @OneToMany(mappedBy = "profile", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private Set<Project> projects = new LinkedHashSet<>();

    @OneToOne(mappedBy = "profile", cascade = CascadeType.ALL, orphanRemoval = true)
    private PlatformLinks platformLinks;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
