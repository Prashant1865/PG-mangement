package com.pgmanagement.pg_managemnt_system.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateMaintenanceRequest {
    private String status;       // OPEN / IN_PROGRESS / FIXED / CLOSED
    private String assignedTo;   // kisko assign kiya
    private String adminNote;    // admin ka note / remark
    private String priority;     // priority change karna ho toh
}