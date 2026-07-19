package com.pgmanagement.pg_managemnt_system.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CreateMaintenanceRequest {
    private Long userId;
    private Long pgId;
    private String title;
    private String description;
    private String location;       // "Room 101", "Bathroom" etc.
    private String priority;       // LOW / MEDIUM / HIGH / URGENT
}