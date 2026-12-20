package com.velora.velora.dto;

public record AuthResponse(
        String message,
        String token,
        String fullName,
        String email,
        String role
) {}