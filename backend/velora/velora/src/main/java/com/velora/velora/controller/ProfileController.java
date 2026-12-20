
package com.velora.velora.controller;

import com.velora.velora.dto.ProfileResponse;
import com.velora.velora.dto.UpdateProfileRequest;
import com.velora.velora.entity.User;
import com.velora.velora.repository.UserRepository;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final UserRepository userRepository;

    public ProfileController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // GET LOGGED-IN USER PROFILE
    @GetMapping
    public ResponseEntity<ProfileResponse> getProfile(
            Authentication authentication) {

        User user = userRepository
                .findByEmail(authentication.getName())
                .filter(User::isActive)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        ProfileResponse response = new ProfileResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name()
        );

        return ResponseEntity.ok(response);
    }

    // UPDATE LOGGED-IN USER PROFILE
    @PutMapping
    public ResponseEntity<ProfileResponse> updateProfile(
            Authentication authentication,
            @Valid @RequestBody UpdateProfileRequest request) {

        User user = userRepository
                .findByEmail(authentication.getName())
                .filter(User::isActive)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        user.setFullName(request.fullName().trim());
        user.setPhone(request.phone().trim());

        User updatedUser = userRepository.save(user);

        ProfileResponse response = new ProfileResponse(
                updatedUser.getId(),
                updatedUser.getFullName(),
                updatedUser.getEmail(),
                updatedUser.getPhone(),
                updatedUser.getRole().name()
        );

        return ResponseEntity.ok(response);
    }
}
