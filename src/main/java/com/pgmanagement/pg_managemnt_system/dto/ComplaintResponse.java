package com.pgmanagement.pg_managemnt_system.dto;

import com.pgmanagement.pg_managemnt_system.domain.ComplaintCategory;
import com.pgmanagement.pg_managemnt_system.domain.ComplaintStatus;
import com.pgmanagement.pg_managemnt_system.entities.Complaint;
import lombok.*;

import java.time.LocalDateTime;


@NoArgsConstructor
@AllArgsConstructor
@Builder
@Getter
@Setter
public class ComplaintResponse {

    private Long id;
    private String title;
    private String description;
    private ComplaintCategory category;
    private ComplaintStatus status;
    private String adminRemark;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime resolvedAt;

    // Tenant info
    private Long tenantId;
    private String tenantName;
    private String tenantEmail;

    // PG info
    private Long pgId;
    private String pgName;
    private String pgCity;

    public static ComplaintResponse from(Complaint c) {
        ComplaintResponse res = new ComplaintResponse();
        res.setId(c.getId());

        // Yahan dhyan dein: Entity mein 'subject' hai, 'title' nahi
        res.setTitle(c.getSubject());

        res.setDescription(c.getDescription());

        // Agar Category use karni hai toh Entity mein 'category' field add karni padegi
        // Abhi ke liye isko comment kar sakte hain ya default value de sakte hain
        // res.setCategory(c.getCategory());

        res.setStatus(c.getStatus());

        // Entity mein 'adminReply' hai, 'adminRemark' nahi
        res.setAdminRemark(c.getAdminReply());

        res.setCreatedAt(c.getCreatedAt());
        res.setUpdatedAt(c.getUpdatedAt());

        // Entity mein 'user' field hai
        if (c.getUser() != null) {
            res.setTenantId(c.getUser().getId());
            res.setTenantName(c.getUser().getName());
            res.setTenantEmail(c.getUser().getEmail());
        }

        if (c.getPg() != null) {
            res.setPgId(c.getPg().getId());
            res.setPgName(c.getPg().getName());
            res.setPgCity(c.getPg().getCity());
        }

        return res;
    }

}