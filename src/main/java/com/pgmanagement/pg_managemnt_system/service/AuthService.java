package com.pgmanagement.pg_managemnt_system.service;

import com.pgmanagement.pg_managemnt_system.dto.*;

public interface AuthService {

    // ─── CHANGE 1: Registration ab 2-step hai ───────────────────────────────

    /**
     * Step 1: Form data validate karo, OTP generate karo aur email bhejo.
     * User is step mein database mein save NAHI hoga.
     */
    String registerSendOtp(RegisterRequest request);

    /**
     * Step 2: OTP verify karo — sahi hone par user save hoga aur JWT milega.
     */
    AuthResponse registerVerifyOtp(String email, String otp);

    // ─── Existing methods (koi change nahi) ─────────────────────────────────

    AuthResponse login(LoginRequest request);

    // Password reset ke liye OTP (existing — ForgotPassword flow)
    String sendOtp(String email);

    String resetPassword(ForgotPasswordRequest request);

    AuthResponse updateProfile(String email, UpdateProfileRequest request);
}