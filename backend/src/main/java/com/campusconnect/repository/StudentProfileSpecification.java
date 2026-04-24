package com.campusconnect.repository;

import com.campusconnect.dto.request.StudentFilterRequest;
import com.campusconnect.model.*;
import jakarta.persistence.criteria.*;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

/**
 * JPA Specification for dynamic, multi-criteria student filtering.
 */
public class StudentProfileSpecification {

    public static Specification<StudentProfile> withFilter(StudentFilterRequest filter) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Only approved profiles are searchable by HR/Admin listing
            predicates.add(cb.isTrue(root.get("approved")));

            if (filter == null) return cb.and(predicates.toArray(new Predicate[0]));

            // Name: partial match on firstName OR lastName
            if (filter.name() != null && !filter.name().isBlank()) {
                String pattern = "%" + filter.name().toLowerCase() + "%";
                predicates.add(cb.or(
                    cb.like(cb.lower(root.get("firstName")), pattern),
                    cb.like(cb.lower(root.get("lastName")),  pattern)
                ));
            }

            if (filter.department() != null && !filter.department().isBlank()) {
                predicates.add(cb.like(
                    cb.lower(root.get("department")),
                    "%" + filter.department().toLowerCase() + "%"));
            }

            if (filter.degree() != null && !filter.degree().isBlank()) {
                predicates.add(cb.like(
                    cb.lower(root.get("degree")),
                    "%" + filter.degree().toLowerCase() + "%"));
            }

            // Location: partial match on currentLocation OR nativeLocation
            if (filter.location() != null && !filter.location().isBlank()) {
                String locPattern = "%" + filter.location().toLowerCase() + "%";
                predicates.add(cb.or(
                    cb.like(cb.lower(root.get("currentLocation")), locPattern),
                    cb.like(cb.lower(root.get("nativeLocation")),  locPattern)
                ));
            }

            if (filter.minCgpa() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("cgpa"), filter.minCgpa()));
            }
            if (filter.maxCgpa() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("cgpa"), filter.maxCgpa()));
            }
            if (filter.minTenthPercentage() != null) {
                predicates.add(cb.greaterThanOrEqualTo(
                    root.get("tenthPercentage"), filter.minTenthPercentage()));
            }
            if (filter.minTwelfthPercentage() != null) {
                predicates.add(cb.greaterThanOrEqualTo(
                    root.get("twelfthPercentage"), filter.minTwelfthPercentage()));
            }
            if (filter.minAge() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("age"), filter.minAge()));
            }
            if (filter.maxAge() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("age"), filter.maxAge()));
            }
            if (filter.graduationYearFrom() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("endYear"), filter.graduationYearFrom()));
            }
            if (filter.graduationYearTo() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("endYear"), filter.graduationYearTo()));
            }

            // Filter by skills (student must have ALL listed skills)
            if (filter.skills() != null && !filter.skills().isEmpty()) {
                for (String skill : filter.skills()) {
                    Subquery<Long> sq = query.subquery(Long.class);
                    Root<Skill> skillRoot = sq.from(Skill.class);
                    sq.select(skillRoot.get("profile").get("id"))
                        .where(cb.and(
                            cb.equal(skillRoot.get("profile"), root),
                            cb.like(cb.lower(skillRoot.get("skillName")), "%" + skill.toLowerCase() + "%")
                        ));
                    predicates.add(cb.exists(sq));
                }
            }

            // Filter by certifications (partial match on cert name)
            if (filter.certifications() != null && !filter.certifications().isEmpty()) {
                for (String cert : filter.certifications()) {
                    Subquery<Long> sq = query.subquery(Long.class);
                    Root<Certification> certRoot = sq.from(Certification.class);
                    sq.select(certRoot.get("profile").get("id"))
                        .where(cb.and(
                            cb.equal(certRoot.get("profile"), root),
                            cb.like(cb.lower(certRoot.get("certName")), "%" + cert.toLowerCase() + "%")
                        ));
                    predicates.add(cb.exists(sq));
                }
            }

            // Filter by internship role (partial match)
            if (filter.internshipRole() != null && !filter.internshipRole().isBlank()) {
                Subquery<Long> sq = query.subquery(Long.class);
                Root<Internship> intRoot = sq.from(Internship.class);
                sq.select(intRoot.get("profile").get("id"))
                    .where(cb.and(
                        cb.equal(intRoot.get("profile"), root),
                        cb.like(cb.lower(intRoot.get("role")),
                            "%" + filter.internshipRole().toLowerCase() + "%")
                    ));
                predicates.add(cb.exists(sq));
            }

            query.distinct(true);
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
