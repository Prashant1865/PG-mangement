package com.pgmanagement.pg_managemnt_system.service.impl;

import com.pgmanagement.pg_managemnt_system.domain.Status;
import com.pgmanagement.pg_managemnt_system.domain.USER_ROLE;
import com.pgmanagement.pg_managemnt_system.dto.*;
import com.pgmanagement.pg_managemnt_system.entities.User;
import com.pgmanagement.pg_managemnt_system.repository.UserRepository;
import com.pgmanagement.pg_managemnt_system.security.JwtUtil;
import com.pgmanagement.pg_managemnt_system.service.AuthService;
import com.pgmanagement.pg_managemnt_system.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private static final Logger log = LogManager.getLogger(AuthServiceImpl.class);

    private static final String ADMIN_SECRET = "MY_ADMIN_123";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final JavaMailSender mailSender;
    private final EmailService emailService;

    // ─── Password-reset OTP store ────────────────────────────────────────────
    private final Map<String, String>        otpStore     = new ConcurrentHashMap<>();
    private final Map<String, LocalDateTime> otpExpiry    = new ConcurrentHashMap<>();

    // ─── Registration OTP + pending user store ───────────────────────────────
    private final Map<String, RegisterRequest> pendingUsers = new ConcurrentHashMap<>();
    private final Map<String, String>          regOtpStore  = new ConcurrentHashMap<>();
    private final Map<String, LocalDateTime>   regOtpExpiry = new ConcurrentHashMap<>();

    // ─── Registration Step 1: OTP bhejo ─────────────────────────────────────
    @Override
    public String registerSendOtp(RegisterRequest request) {

        log.info("Registration OTP requested for: {}", request.getEmail());

        validateEmail(request.getEmail());

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("This email is already registered. Please login.");
        }

        String otp = String.format("%06d", new Random().nextInt(999999));

        // ✅ SIMPLE ROLE LOGIC (NO ADMIN CODE)
        USER_ROLE role = USER_ROLE.ROLE_USER; // default

        if (request.getRole() != null) {
            try {
                role = USER_ROLE.valueOf(request.getRole().toUpperCase());
            } catch (Exception e) {
                role = USER_ROLE.ROLE_USER; // fallback
            }
        }

        // request me role set kar do
        request.setRole(role.name());

        pendingUsers.put(request.getEmail(), request);
        regOtpStore.put(request.getEmail(), otp);
        regOtpExpiry.put(request.getEmail(), LocalDateTime.now().plusMinutes(10));

        emailService.sendRegistrationOtp(request.getEmail(), request.getName(), otp);

        return "OTP sent to " + request.getEmail();
    }
    // ─── Registration Step 2: OTP verify karo, user save karo ───────────────
    @Override
    public AuthResponse registerVerifyOtp(String email, String otp) {

        log.info("Registration OTP verify for: {}", email);

        if (!regOtpStore.containsKey(email)) {
            throw new RuntimeException("No pending registration found.");
        }

        if (LocalDateTime.now().isAfter(regOtpExpiry.get(email))) {
            regOtpStore.remove(email);
            regOtpExpiry.remove(email);
            pendingUsers.remove(email);
            throw new RuntimeException("OTP expired.");
        }

        if (!regOtpStore.get(email).equals(otp)) {
            throw new RuntimeException("Invalid OTP.");
        }

        RegisterRequest request = pendingUsers.get(email);

// ✅ DIRECT ROLE USE
        USER_ROLE role = USER_ROLE.valueOf(request.getRole());

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .gender(request.getGender())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role) // ✅ admin ya user jo bhi bheja
                .status(Status.ACTIVE)
                .createdDate(LocalDateTime.now())
                .build();

        userRepository.save(user);

        regOtpStore.remove(email);
        regOtpExpiry.remove(email);
        pendingUsers.remove(email);

        String token = jwtUtil.generateToken(user.getEmail());

        return new AuthResponse(
                token,
                "Registration Successful!",
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole().name()
        );
    }
    // ─── Login ───────────────────────────────────────────────────────────────
    @Override
    public AuthResponse login(LoginRequest request) {
        log.info("Login attempt: {}", request.getEmail());
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> {
                    log.warn("Login failed — user not found: {}", request.getEmail());
                    return new RuntimeException("User not found");
                });
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            log.warn("Login failed — wrong password: {}", request.getEmail());
            throw new RuntimeException("Invalid Password");
        }
        log.info("Login successful — email: {}, role: {}", user.getEmail(), user.getRole());
        String token = jwtUtil.generateToken(user.getEmail());
        return new AuthResponse(token, "Login Successful",
                user.getId(), user.getName(), user.getEmail(), user.getRole().name());
    }

    // ─── Password Reset: OTP bhejo ───────────────────────────────────────────
    @Override
    public String sendOtp(String email) {
        log.info("Password-reset OTP requested for: {}", email);
        userRepository.findByEmail(email).orElseThrow(() -> {
            log.warn("OTP failed — no account: {}", email);
            return new RuntimeException("No account found with this email address");
        });
        String otp = String.format("%06d", new Random().nextInt(999999));
        otpStore.put(email, otp);
        otpExpiry.put(email, LocalDateTime.now().plusMinutes(10));
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("PG Management - Password Reset OTP");
        message.setText("Hello,\n\nYour OTP: " + otp + "\n\nValid for 10 minutes.\n\nRegards,\nPG Management Team");
        mailSender.send(message);
        log.info("Password-reset OTP sent to: {}", email);
        return "OTP sent successfully to " + email;
    }

    // ─── Password Reset: Verify karo ─────────────────────────────────────────
    @Override
    public String resetPassword(ForgotPasswordRequest request) {
        String email = request.getEmail();
        log.info("Password reset attempt for: {}", email);
        if (!otpStore.containsKey(email)) {
            log.warn("No OTP found for: {}", email);
            throw new RuntimeException("OTP not found. Please request a new OTP.");
        }
        if (LocalDateTime.now().isAfter(otpExpiry.get(email))) {
            otpStore.remove(email);
            otpExpiry.remove(email);
            log.warn("OTP expired for: {}", email);
            throw new RuntimeException("OTP has expired.");
        }
        if (!otpStore.get(email).equals(request.getOtp())) {
            log.warn("Invalid OTP for: {}", email);
            throw new RuntimeException("Invalid OTP.");
        }
        if (!request.getNewPassword().equals(request.getConfirmPassword()))
            throw new RuntimeException("Passwords do not match");
        if (request.getNewPassword().length() < 6)
            throw new RuntimeException("Password must be at least 6 characters");
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (passwordEncoder.matches(request.getNewPassword(), user.getPassword()))
            throw new RuntimeException("New password cannot be same as old.");
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        otpStore.remove(email);
        otpExpiry.remove(email);
        log.info("Password reset successful: {}", email);
        return "Password reset successfully!";
    }

    // ─── Profile Update ───────────────────────────────────────────────────────
    @Override
    public AuthResponse updateProfile(String email, UpdateProfileRequest request) {
        log.info("Profile update for: {}", email);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (request.getCurrentPassword() == null || request.getCurrentPassword().isBlank())
            throw new RuntimeException("Current password is required");
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            log.warn("Wrong current password for: {}", email);
            throw new RuntimeException("Current password is incorrect");
        }
        if (request.getName() != null && !request.getName().isBlank())
            user.setName(request.getName().trim());
        if (request.getPhone() != null && !request.getPhone().isBlank())
            user.setPhone(request.getPhone().trim());
        if (request.getNewPassword() != null && !request.getNewPassword().isBlank()) {
            if (request.getNewPassword().length() < 6) throw new RuntimeException("Min 6 characters");
            if (passwordEncoder.matches(request.getNewPassword(), user.getPassword()))
                throw new RuntimeException("Same as current");
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        }
        userRepository.save(user);
        log.info("Profile updated: {}", email);
        return new AuthResponse(jwtUtil.generateToken(user.getEmail()), "Profile updated successfully",
                user.getId(), user.getName(), user.getEmail(), user.getRole().name());
    }

    // ─── Scheduled Cleanup — Har 5 minute mein expired OTPs hatao ───────────
    @Scheduled(fixedRate = 300_000)
    public void cleanupExpiredOtps() {
        LocalDateTime now = LocalDateTime.now();

        regOtpExpiry.entrySet().removeIf(entry -> {
            if (now.isAfter(entry.getValue())) {
                String email = entry.getKey();
                regOtpStore.remove(email);
                pendingUsers.remove(email);
                log.info("Cleaned up expired registration OTP for: {}", email);
                return true;
            }
            return false;
        });

        otpExpiry.entrySet().removeIf(entry -> {
            if (now.isAfter(entry.getValue())) {
                String email = entry.getKey();
                otpStore.remove(email);
                log.info("Cleaned up expired password-reset OTP for: {}", email);
                return true;
            }
            return false;
        });
    }

    // ─── Email Validation ─────────────────────────────────────────────────────
    private void validateEmail(String email) {
        if (email == null || email.isBlank()) throw new RuntimeException("Email is required");
        String trimmed = email.trim().toLowerCase();
        if (!trimmed.matches("^[a-zA-Z0-9][a-zA-Z0-9._+\\-]{2,}[a-zA-Z0-9]@[a-zA-Z0-9][a-zA-Z0-9.\\-]*\\.[a-zA-Z]{2,}$")) {
            log.warn("Invalid email: {}", email);
            throw new RuntimeException("Invalid email format.");
        }
        String[] blocked = {"mailinator.com","guerrillamail.com","tempmail.com","throwaway.email",
                "yopmail.com","sharklasers.com","spam4.me","trashmail.com","fakeinbox.com",
                "maildrop.cc","dispostable.com","test.com","example.com","fake.com","noreply.com"};
        for (String b : blocked) {
            if (trimmed.endsWith("@" + b)) {
                log.warn("Disposable email: {}", email);
                throw new RuntimeException("Disposable emails not allowed.");
            }
        }
        String local = trimmed.split("@")[0];
        if (local.length() < 3) throw new RuntimeException("Email too short.");
        if (local.matches("^[0-9]+$")) throw new RuntimeException("Invalid email.");
        String letters = local.replaceAll("[^a-zA-Z]", "");
        if (letters.length() >= 5 && letters.chars().filter(c -> "aeiou".indexOf(c) >= 0).count() == 0)
            throw new RuntimeException("Email appears invalid.");
        if (local.matches("^(.)\\1{3,}.*$")) throw new RuntimeException("Email appears invalid.");
    }
}