package com.pgmanagement.pg_managemnt_system.entities;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.pgmanagement.pg_managemnt_system.domain.MaintenancePriority;
import com.pgmanagement.pg_managemnt_system.domain.MaintenanceStatus;
import jakarta.persistence.*;
import lombok.*;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;

@Entity
@Table(name = "maintenance_requests", indexes = {
        @Index(name = "idx_maint_pg",     columnList = "pg_id"),
        @Index(name = "idx_maint_user",   columnList = "user_id"),
        @Index(name = "idx_maint_status", columnList = "status")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MaintenanceRequest implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;          // e.g. "AC kharab hai"

    @Column(columnDefinition = "TEXT")
    private String description;    // detail description

    @Column(nullable = true)
    private String location;       // e.g. "Room 101", "Bathroom", "Common area"

    @Enumerated(EnumType.STRING)
    private MaintenanceStatus status;

    @Enumerated(EnumType.STRING)
    private MaintenancePriority priority;

    // Admin assigns karo kisi ko (free text — naam ya contact)
    @Column(nullable = true)
    private String assignedTo;

    // Admin remarks / notes
    @Column(columnDefinition = "TEXT", nullable = true)
    private String adminNote;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime resolvedAt;

    // Tenant jo request raise kiya
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties({"password", "profilePhoto", "createdDate", "gender", "status", "role"})
    private User user;

    // Kis PG ke liye hai
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "pg_id")
    @JsonIgnoreProperties({"admin", "amenitiesRaw", "imagesJson", "description", "createdAt"})
    private Pg pg;
}