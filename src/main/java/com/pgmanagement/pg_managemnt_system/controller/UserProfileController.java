package com.pgmanagement.pg_managemnt_system.controller;

import com.pgmanagement.pg_managemnt_system.dto.UpdateProfileRequest;
import com.pgmanagement.pg_managemnt_system.dto.UserProfileResponse;
import com.pgmanagement.pg_managemnt_system.entities.User;
import com.pgmanagement.pg_managemnt_system.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/user")
@RequiredArgsConstructor
public class UserProfileController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // ✅ Profile dekhne ke liye
    @GetMapping("/profile")
    public ResponseEntity<UserProfileResponse> getProfile(
            @AuthenticationPrincipal UserDetails userDetails) {

        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(UserProfileResponse.from(user));
    }

    // ✅ Profile update karne ke liye
    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody UpdateProfileRequest request) {

        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Current password verify karo — required
        if (request.getCurrentPassword() == null || request.getCurrentPassword().isBlank())
            throw new RuntimeException("Current password is required");

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword()))
            throw new RuntimeException("Current password is incorrect");

        // Name, phone, gender update
        if (request.getName() != null && !request.getName().trim().isEmpty())
            user.setName(request.getName().trim());

        if (request.getPhone() != null && !request.getPhone().trim().isEmpty())
            user.setPhone(request.getPhone().trim());

        if (request.getGender() != null && !request.getGender().trim().isEmpty())
            user.setGender(request.getGender().trim().toUpperCase());

        // Profile photo update — Base64 string
        if (request.getProfilePhoto() != null && !request.getProfilePhoto().trim().isEmpty())
            user.setProfilePhoto(request.getProfilePhoto().trim());

        // Password change — optional
        if (request.getNewPassword() != null && !request.getNewPassword().isBlank()) {
            if (request.getNewPassword().length() < 6)
                throw new RuntimeException("New password must be at least 6 characters");
            if (passwordEncoder.matches(request.getNewPassword(), user.getPassword()))
                throw new RuntimeException("New password cannot be same as current password");
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        }

        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "message", "Profile updated successfully!",
                "user", UserProfileResponse.from(user)
        ));
    }
}