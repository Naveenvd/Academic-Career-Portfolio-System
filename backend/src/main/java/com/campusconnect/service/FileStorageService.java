package com.campusconnect.service;

import com.campusconnect.exception.BadRequestException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Set;
import java.util.UUID;

/**
 * Handles file storage for profile photos.
 * Files are stored in the directory configured by {@code app.upload.dir}
 * and served publicly at {@code /uploads/**}.
 */
@Slf4j
@Service
public class FileStorageService {

    private static final Set<String> ALLOWED_TYPES =
            Set.of("image/jpeg", "image/jpg", "image/png", "image/webp");
    private static final long MAX_BYTES = 5L * 1024 * 1024; // 5 MB

    @Value("${app.upload.dir}")
    private String uploadDir;

    /**
     * Stores a profile photo and returns the public URL path,
     * e.g. {@code /uploads/profile_1_<uuid>.jpg}.
     * Prefix with {@code environment.apiUrl} on the frontend.
     */
    public String storeProfilePhoto(MultipartFile file, Long userId) {
        validate(file);
        try {
            Path dir = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(dir);

            String name = "profile_" + userId + "_" + UUID.randomUUID()
                          + "." + extension(file.getOriginalFilename());
            Files.copy(file.getInputStream(), dir.resolve(name),
                       StandardCopyOption.REPLACE_EXISTING);

            log.info("Stored profile photo for user {}: {}", userId, name);
            return "/uploads/" + name;
        } catch (IOException ex) {
            log.error("File storage failed", ex);
            throw new RuntimeException("Could not store file. Please try again.");
        }
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private void validate(MultipartFile file) {
        if (file == null || file.isEmpty())
            throw new BadRequestException("Please select an image to upload.");
        if (!ALLOWED_TYPES.contains(file.getContentType()))
            throw new BadRequestException("Only JPEG, PNG and WebP images are allowed.");
        if (file.getSize() > MAX_BYTES)
            throw new BadRequestException("Image must not exceed 5 MB.");
    }

    private String extension(String filename) {
        if (filename == null || !filename.contains(".")) return "jpg";
        return filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
    }
}
