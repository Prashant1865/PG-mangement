package com.pgmanagement.pg_managemnt_system.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ReplyComplaintRequest {
    private String adminReply;
    private String status;
}