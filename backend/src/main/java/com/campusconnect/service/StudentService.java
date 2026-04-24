package com.campusconnect.service;

import com.campusconnect.dto.request.ProfileUpdatePayload;
import com.campusconnect.dto.response.StudentProfileResponse;
import com.campusconnect.exception.BadRequestException;
import com.campusconnect.exception.ResourceNotFoundException;
import com.campusconnect.model.*;
import com.campusconnect.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentProfileRepository profileRepository;
    private final ProfileUpdateRequestRepository updateRequestRepository;
    private final NotificationService notificationService;
    private final ObjectMapper objectMapper;
    private final FileStorageService fileStorageService;

    @Transactional(readOnly = true)
    public StudentProfileResponse getProfile(Long userId) {
        StudentProfile profile = profileRepository.findByUserIdWithDetails(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Student profile", userId));
        return mapToResponse(profile);
    }

    @Transactional
    public String uploadProfilePhoto(Long userId, MultipartFile file) {
        StudentProfile profile = profileRepository.findByUserId(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
        String url = fileStorageService.storeProfilePhoto(file, userId);
        profile.setProfileImage(url);
        profileRepository.save(profile);
        log.info("Profile photo updated for user {}: {}", userId, url);
        return url;
    }

    @Transactional
    public void submitUpdateRequest(Long userId, ProfileUpdatePayload req) {
        StudentProfile profile = profileRepository.findByUserId(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));

        // Prevent multiple pending requests
        if (updateRequestRepository.existsByProfileIdAndStatus(
                profile.getId(), com.campusconnect.model.ProfileUpdateRequest.Status.PENDING)) {
            throw new BadRequestException("You already have a pending update request. Wait for admin review.");
        }

        try {
            String requestJson = objectMapper.writeValueAsString(req);
            com.campusconnect.model.ProfileUpdateRequest updateReq =
                com.campusconnect.model.ProfileUpdateRequest.builder()
                    .profile(profile)
                    .requestData(requestJson)
                    .build();
            updateRequestRepository.save(updateReq);
            log.info("Profile update request submitted for user {}", userId);
        } catch (Exception e) {
            throw new BadRequestException("Failed to serialize update request");
        }
    }

    @Transactional(readOnly = true)
    public List<com.campusconnect.model.ProfileUpdateRequest> getUpdateRequestHistory(Long userId) {
        StudentProfile profile = profileRepository.findByUserId(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
        return updateRequestRepository.findByProfileIdOrderBySubmittedAtDesc(profile.getId());
    }

    // ── Mapping ──────────────────────────────────────────────────────────────

    public StudentProfileResponse mapToResponse(StudentProfile p) {
        return new StudentProfileResponse(
            p.getId(),
            p.getUser().getId(),
            p.getUser().getEmail(),
            p.getFirstName(), p.getLastName(), p.getDob(), p.getAge(),
            p.getPhone(), p.getNativeLocation(), p.getCurrentLocation(), p.getProfileImage(),
            p.getTenthSchool(), p.getTenthLocation(), p.getTenthPercentage(),
            p.getTwelfthSchool(), p.getTwelfthLocation(), p.getTwelfthPercentage(),
            p.getCollegeName(), p.getCollegeLocation(),
            p.getDegree(), p.getDepartment(), p.getCgpa(),
            p.getStartYear(), p.getEndYear(),
            p.getSkills().stream().map(Skill::getSkillName).toList(),
            p.getCertifications().stream()
                .map(c -> new StudentProfileResponse.CertificationDto(c.getCertName(), c.getVerificationUrl()))
                .toList(),
            p.getInternships().stream()
                .map(i -> new StudentProfileResponse.InternshipDto(i.getCompanyName(), i.getRole(), i.getDuration()))
                .toList(),
            p.getProjects().stream()
                .map(pr -> new StudentProfileResponse.ProjectDto(
                    pr.getProjectName(), pr.getGithubUrl(), pr.getHostedUrl(), pr.getDescription()))
                .toList(),
            p.getPlatformLinks() != null
                ? new StudentProfileResponse.PlatformLinksDto(
                    p.getPlatformLinks().getGithub(), p.getPlatformLinks().getLeetcode(),
                    p.getPlatformLinks().getGfg(), p.getPlatformLinks().getHackerrank(),
                    p.getPlatformLinks().getCodechef(), p.getPlatformLinks().getCodeforces())
                : null,
            p.isApproved(),
            p.getUpdatedAt()
        );
    }

    /**
     * Apply an approved update request to the live profile.
     * Called by AdminService after approval.
     */
    @Transactional
    public void applyUpdateRequest(StudentProfile profile, ProfileUpdatePayload req) {
        if (req.personalInfo() != null) {
            var pi = req.personalInfo();
            if (pi.firstName() != null && !pi.firstName().isBlank()) profile.setFirstName(pi.firstName());
            if (pi.lastName()  != null && !pi.lastName().isBlank())  profile.setLastName(pi.lastName());
            if (pi.dob() != null) {
                profile.setDob(pi.dob());
                profile.setAge(java.time.LocalDate.now().getYear() - pi.dob().getYear());
            }
            if (pi.phone()           != null && !pi.phone().isBlank())           profile.setPhone(pi.phone());
            if (pi.nativeLocation()  != null && !pi.nativeLocation().isBlank())  profile.setNativeLocation(pi.nativeLocation());
            if (pi.currentLocation() != null && !pi.currentLocation().isBlank()) profile.setCurrentLocation(pi.currentLocation());
        }
        if (req.academicInfo() != null) {
            var ai = req.academicInfo();
            if (ai.tenth() != null) {
                if (ai.tenth().school()     != null && !ai.tenth().school().isBlank()) profile.setTenthSchool(ai.tenth().school());
                if (ai.tenth().location()   != null) profile.setTenthLocation(ai.tenth().location());
                if (ai.tenth().percentage() != null) profile.setTenthPercentage(ai.tenth().percentage());
            }
            if (ai.twelfth() != null) {
                if (ai.twelfth().school()     != null && !ai.twelfth().school().isBlank()) profile.setTwelfthSchool(ai.twelfth().school());
                if (ai.twelfth().location()   != null) profile.setTwelfthLocation(ai.twelfth().location());
                if (ai.twelfth().percentage() != null) profile.setTwelfthPercentage(ai.twelfth().percentage());
            }
            if (ai.college() != null) {
                if (ai.college().name()       != null && !ai.college().name().isBlank())       profile.setCollegeName(ai.college().name());
                if (ai.college().location()   != null)                                          profile.setCollegeLocation(ai.college().location());
                if (ai.college().cgpa()       != null)                                          profile.setCgpa(ai.college().cgpa());
                if (ai.college().degree()     != null && !ai.college().degree().isBlank())     profile.setDegree(ai.college().degree());
                if (ai.college().department() != null && !ai.college().department().isBlank()) profile.setDepartment(ai.college().department());
                if (ai.college().startYear()  != null) profile.setStartYear(ai.college().startYear());
                if (ai.college().endYear()    != null) profile.setEndYear(ai.college().endYear());
            }
        }
        if (req.technicalPursuits() != null) {
            var tp = req.technicalPursuits();
            // Clear and re-add skills
            profile.getSkills().clear();
            if (tp.skills() != null) {
                tp.skills().forEach(s -> profile.getSkills().add(
                    Skill.builder().profile(profile).skillName(s).build()));
            }
            // Clear and re-add certifications
            profile.getCertifications().clear();
            if (tp.certifications() != null) {
                tp.certifications().forEach(c -> profile.getCertifications().add(
                    Certification.builder().profile(profile)
                        .certName(c.name()).verificationUrl(c.verificationUrl()).build()));
            }
            // Clear and re-add internships
            profile.getInternships().clear();
            if (tp.internships() != null) {
                tp.internships().forEach(i -> profile.getInternships().add(
                    Internship.builder().profile(profile)
                        .companyName(i.companyName()).role(i.role()).duration(i.duration()).build()));
            }
            // Clear and re-add projects
            profile.getProjects().clear();
            if (tp.projects() != null) {
                tp.projects().forEach(pr -> profile.getProjects().add(
                    Project.builder().profile(profile)
                        .projectName(pr.projectName())
                        .githubUrl(pr.githubUrl())
                        .hostedUrl(pr.hostedUrl())
                        .description(pr.description())
                        .build()));
            }
        }
        if (req.platformLinks() != null) {
            var pl = req.platformLinks();
            PlatformLinks links = profile.getPlatformLinks();
            if (links == null) {
                links = PlatformLinks.builder().profile(profile).build();
                profile.setPlatformLinks(links);
            }
            links.setGithub(pl.github());
            links.setLeetcode(pl.leetcode());
            links.setGfg(pl.gfg());
            links.setHackerrank(pl.hackerrank());
            links.setCodechef(pl.codechef());
            links.setCodeforces(pl.codeforces());
        }
        profile.setApproved(true);
        profileRepository.save(profile);
    }
}
