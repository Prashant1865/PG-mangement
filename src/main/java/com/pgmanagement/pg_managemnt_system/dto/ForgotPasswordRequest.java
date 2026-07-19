package com.pgmanagement.pg_managemnt_system.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ForgotPasswordRequest {

    private String email;
    private String otp;
    private String oldPassword;
    private String newPassword;
    private String confirmPassword;
}