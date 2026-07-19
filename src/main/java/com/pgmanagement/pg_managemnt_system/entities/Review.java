package com.pgmanagement.pg_managemnt_system.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.persistence.FetchType;
import lombok.*;
import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;

@Entity
@Table(name = "reviews", indexes = {
        @Index(name = "idx_review_pg", columnList = "pg_id"),
        @Index(name = "idx_review_user", columnList = "user_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Review implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ── Overall rating (1–5) — existing field, unchanged ────────────────────
    private int rating;

    // ── Category-wise breakdown ratings (1–5, optional) ─────────────────────
    // Nullable: purane reviews mein yeh fields nahi honge — backward compatible
    private Integer cleanlinessRating;  // Cleanliness & hygiene
    private Integer foodRating;         // Food quality & variety
    private Integer wifiRating;         // WiFi speed & reliability
    private Integer securityRating;     // Safety & security

    private String comment;

    @JsonIgnore
    private LocalDateTime createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties({"password", "role", "status", "createdDate", "phone", "gender", "profilePhoto"})
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pg_id")
    @JsonIgnoreProperties({"rooms", "reviews", "category", "description", "createdAt"})
    private Pg pg;
}