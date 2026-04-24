package com.campusconnect.dto.response;

import com.campusconnect.model.User;

public record AuthResponse(
    String accessToken,
    String refreshToken,
    String tokenType,
    long expiresIn,
    UserSummary user
) {
    public record UserSummary(Long id, String email, User.Role role) {}
    public AuthResponse(String accessToken, String refreshToken, long expiresIn, UserSummary user) {
        this(accessToken, refreshToken, "Bearer", expiresIn, user);
    }
}
