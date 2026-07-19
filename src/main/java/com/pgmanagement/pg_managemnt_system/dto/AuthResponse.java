package com.pgmanagement.pg_managemnt_system.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String token;
    private String message;
    private Long id;
    private String name;
    private String email;
    private String role;
    private String gender; // ✅ Gender add kiya — booking restriction ke liye

    // Old constructor — backward compatible
    public AuthResponse(String token, String message) {
        this.token = token;
        this.message = message;
    }

    // ✅ Gender ke bina wala constructor (purane code ke liye)
    public AuthResponse(String token, String message, Long id, String name, String email, String role) {
        this.token = token;
        this.message = message;
        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;
    }
}