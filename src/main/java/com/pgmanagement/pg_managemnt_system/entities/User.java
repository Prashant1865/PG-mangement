package com.pgmanagement.pg_managemnt_system.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.pgmanagement.pg_managemnt_system.domain.Status;
import com.pgmanagement.pg_managemnt_system.domain.USER_ROLE;
import jakarta.persistence.*;
import lombok.*;
import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;

@Entity
@Table(name = "users", indexes = {
        @Index(name = "idx_user_email", columnList = "email", unique = true),
        @Index(name = "idx_user_role", columnList = "role")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String phone;

    @JsonIgnore
    @Column(nullable = false)
    private String password;

    private String gender;

    @Enumerated(EnumType.STRING)
    private USER_ROLE role;

    @Enumerated(EnumType.STRING)
    private Status status;

    @JsonIgnore
    private LocalDateTime createdDate;

    @JsonIgnore
    @Column(columnDefinition = "LONGTEXT")
    private String profilePhoto;
}