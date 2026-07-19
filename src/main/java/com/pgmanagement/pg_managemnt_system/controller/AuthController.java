package com.pgmanagement.pg_managemnt_system.controller;

import com.pgmanagement.pg_managemnt_system.dto.*;
import com.pgmanagement.pg_managemnt_system.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private static final Logger log = LogManager.getLogger(AuthController.class);
    private final AuthService authService;

    // ─── CHANGE 1: Registration ab 2-step hai ───────────────────────────────

    /**
     * Step 1: User ka form data lo, OTP generate karo aur email bhejo.
     * User abhi save NAHI hoga — sirf OTP jayega.
     */
    @PostMapping("/register/send-otp")
    public ResponseEntity<String> registerSendOtp(@Valid @RequestBody RegisterRequest request) {
        log.info("Registration OTP request for email: {}", request.getEmail());
        String result = authService.registerSendOtp(request);
        log.info("Registration OTP sent to: {}", request.getEmail());
        return ResponseEntity.ok(result);
    }

    /**
     * Step 2: OTP verify karo — sahi hone par user save hoga aur JWT milega.
     */
    @PostMapping("/register/verify-otp")
    public ResponseEntity<AuthResponse> registerVerifyOtp(
            @RequestParam String email,
            @RequestParam String otp) {
        log.info("Registration OTP verify for email: {}", email);
        AuthResponse response = authService.registerVerifyOtp(email, otp);
        log.info("User registered successfully: {}", email);
        return ResponseEntity.ok(response);
    }

    // ─── OLD /register endpoint — backward compat ke liye HATAYA, ab kaam nahi karega ───
    // Agar aap chahte hain ke purana endpoint bhi rahe toh neeche uncomment karo.
    // Lekin recommended yahi hai ke frontend ko naya flow use karne do.
    //
    // @PostMapping("/register")
    // public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) { ... }

    // ─── EXISTING ENDPOINTS (koi change nahi) ───────────────────────────────

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        log.info("Login attempt for email: {}", request.getEmail());
        AuthResponse response = authService.login(request);
        log.info("Login successful: {}", request.getEmail());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/send-otp")
    public ResponseEntity<String> sendOtp(@RequestParam String email) {
        log.info("Password-reset OTP send request for: {}", email);
        return ResponseEntity.ok(authService.sendOtp(email));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(@RequestBody ForgotPasswordRequest request) {
        log.info("Password reset request for: {}", request.getEmail());
        return ResponseEntity.ok(authService.resetPassword(request));
    }

    @PutMapping("/profile/update")
    public ResponseEntity<AuthResponse> updateProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody UpdateProfileRequest request) {
        log.info("Profile update for: {}", userDetails.getUsername());
        return ResponseEntity.ok(authService.updateProfile(userDetails.getUsername(), request));
    }

    @GetMapping("/ping")
    public ResponseEntity<String> ping(@AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) {
            log.warn("Ping with no auth");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }
        log.debug("Ping from: {}", userDetails.getUsername());
        return ResponseEntity.ok("ok");
    }
}