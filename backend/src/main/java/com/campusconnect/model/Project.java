package com.campusconnect.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "projects")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@EqualsAndHashCode(of = "id")
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "profile_id", nullable = false)
    private StudentProfile profile;

    @Column(name = "project_name", nullable = false)
    private String projectName;

    @Column(name = "github_url", length = 512)
    private String githubUrl;

    @Column(name = "hosted_url", length = 512)
    private String hostedUrl;

    @Column(length = 1000)
    private String description;
}
