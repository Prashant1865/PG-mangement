package com.pgmanagement.pg_managemnt_system.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateProfileRequest {
    private String name;
    private String phone;
    private String gender;
    private String profilePhoto;
    private String currentPassword;
    private String newPassword;
}