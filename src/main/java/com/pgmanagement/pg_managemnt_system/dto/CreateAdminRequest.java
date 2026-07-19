package com.pgmanagement.pg_managemnt_system.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateAdminRequest {

    private String name;
    private String email;
    private String phone;
    private String password;
    private String role;
}