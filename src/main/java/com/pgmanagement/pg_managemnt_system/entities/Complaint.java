package com.pgmanagement.pg_managemnt_system.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.pgmanagement.pg_managemnt_system.domain.ComplaintStatus;
import jakarta.persistence.*;
import lombok.*;
import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;

@Entity
@Table(name = "complaints")
@Getter
@Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Complaint implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // title aur subject dono nullable rakhte hain — koi bhi missing ho toh crash na ho
    @Column(nullable = true)
    private String title;

    @Column(nullable = true)
    private String subject;

    @Column(columnDefinition = "TEXT", nullable = true)
    private String description;

    @Enumerated(EnumType.STRING)
    private ComplaintStatus status;

    @Column(columnDefinition = "TEXT", nullable = true)
    private String adminReply;

    @JsonIgnore
    private LocalDateTime createdAt;

    @JsonIgnore
    private LocalDateTime updatedAt;

    @ManyToOne
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties({"password", "profilePhoto", "createdDate", "gender", "status", "role"})
    private User user;

    @ManyToOne
    @JoinColumn(name = "pg_id")
    @JsonIgnoreProperties({"admin", "createdAt", "description"})
    private Pg pg;
}