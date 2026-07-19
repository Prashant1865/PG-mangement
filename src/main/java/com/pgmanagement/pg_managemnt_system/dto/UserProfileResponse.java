package com.pgmanagement.pg_managemnt_system.dto;

import com.pgmanagement.pg_managemnt_system.entities.User;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserProfileResponse {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private String gender;
    private String role;
    private String status;
    private String createdDate;
    private String profilePhoto;

    public static UserProfileResponse from(User u) {
        return UserProfileResponse.builder()
                .id(u.getId())
                .name(u.getName())
                .email(u.getEmail())
                .phone(u.getPhone())
                .gender(u.getGender())
                .role(u.getRole() != null ? u.getRole().name() : null)
                .status(u.getStatus() != null ? u.getStatus().name() : null)
                .createdDate(u.getCreatedDate() != null ? u.getCreatedDate().toString() : null)
                .profilePhoto(u.getProfilePhoto())
                .build();
    }
}