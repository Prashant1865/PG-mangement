package com.pgmanagement.pg_managemnt_system.repository;

import com.pgmanagement.pg_managemnt_system.domain.MaintenanceStatus;
import com.pgmanagement.pg_managemnt_system.entities.MaintenanceRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaintenanceRepository extends JpaRepository<MaintenanceRequest, Long> {

    // User ki saari requests (tenant dashboard)
    List<MaintenanceRequest> findByUserIdOrderByCreatedAtDesc(Long userId);

    // PG ki saari requests
    List<MaintenanceRequest> findByPgIdOrderByCreatedAtDesc(Long pgId);

    // Admin ke saare PGs ki requests
    @Query("SELECT m FROM MaintenanceRequest m WHERE m.pg.admin.email = :email ORDER BY m.createdAt DESC")
    List<MaintenanceRequest> findByAdminEmailOrderByCreatedAtDesc(@Param("email") String email);

    // Status se filter — admin ke PGs mein
    @Query("SELECT m FROM MaintenanceRequest m WHERE m.pg.admin.email = :email AND m.status = :status ORDER BY m.createdAt DESC")
    List<MaintenanceRequest> findByAdminEmailAndStatus(@Param("email") String email,
                                                       @Param("status") MaintenanceStatus status);

    // Saari requests — SuperAdmin
    List<MaintenanceRequest> findAllByOrderByCreatedAtDesc();

    // Open requests count — admin ke liye
    @Query("SELECT COUNT(m) FROM MaintenanceRequest m WHERE m.pg.admin.email = :email AND m.status = 'OPEN'")
    long countOpenByAdminEmail(@Param("email") String email);

    // ── Analytics ke liye naye queries ───────────────────────────────────────

    // Status count — SuperAdmin ke liye (string use karo)
    @Query("SELECT COUNT(m) FROM MaintenanceRequest m WHERE CAST(m.status AS string) = :status")
    long countByStatus(@Param("status") String status);

    // Status count — Admin ke PGs ke liye
    @Query("SELECT COUNT(m) FROM MaintenanceRequest m WHERE m.pg.admin.email = :email AND CAST(m.status AS string) = :status")
    long countByAdminEmailAndStatusStr(@Param("email") String email, @Param("status") String status);
}