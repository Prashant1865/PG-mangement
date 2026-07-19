package com.pgmanagement.pg_managemnt_system.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateComplaintRequest {
    private Long userId;      // existing
    private Long tenantId;    // frontend /complaint/raise se aata hai
    private Long pgId;
    private String title;     // frontend bhejta hai
    private String subject;   // fallback
    private String description;
    private String category;
}