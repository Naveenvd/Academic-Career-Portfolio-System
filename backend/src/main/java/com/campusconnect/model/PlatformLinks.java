package com.campusconnect.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "platform_links")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PlatformLinks {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "profile_id", unique = true, nullable = false)
    private StudentProfile profile;

    private String github;
    private String leetcode;
    private String gfg;
    private String hackerrank;
    private String codechef;
    private String codeforces;
}
