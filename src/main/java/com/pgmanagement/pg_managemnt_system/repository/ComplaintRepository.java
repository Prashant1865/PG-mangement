package com.pgmanagement.pg_managemnt_system.repository;

import com.pgmanagement.pg_managemnt_system.domain.ComplaintStatus;
import com.pgmanagement.pg_managemnt_system.entities.Complaint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    // User ki saari complaints
    List<Complaint> findByUserIdOrderByCreatedAtDesc(Long userId);

    // PG ki saari complaints
    List<Complaint> findByPgIdOrderByCreatedAtDesc(Long pgId);

    // Admin ke saare PGs ki complaints
    @Query("SELECT c FROM Complaint c WHERE c.pg.admin.email = :email ORDER BY c.createdAt DESC")
    List<Complaint> findByAdminEmailOrderByCreatedAtDesc(@Param("email") String email);

    // Status se filter
    List<Complaint> findByStatusOrderByCreatedAtDesc(ComplaintStatus status);

    // Saari complaints (SuperAdmin ke liye)
    List<Complaint> findAllByOrderByCreatedAtDesc();

    // ── Analytics ke liye naye queries ───────────────────────────────────────

    // Status count — SuperAdmin (string use karo taaki enum conversion issue na ho)
    @Query("SELECT COUNT(c) FROM Complaint c WHERE CAST(c.status AS string) = :status")
    long countByStatus(@Param("status") String status);

    // Status count — Admin ke PGs ke liye
    @Query("SELECT COUNT(c) FROM Complaint c WHERE c.pg.admin.email = :email AND CAST(c.status AS string) = :status")
    long countByAdminEmailAndStatus(@Param("email") String email, @Param("status") String status);
}