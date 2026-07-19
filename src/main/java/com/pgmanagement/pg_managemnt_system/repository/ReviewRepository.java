package com.pgmanagement.pg_managemnt_system.repository;

import com.pgmanagement.pg_managemnt_system.entities.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    @Query("SELECT COUNT(r) FROM Review r WHERE r.rating >= 4")
    long countHappyTenants();

    @Query("SELECT COUNT(r) FROM Review r WHERE r.pg.admin.email = :email AND r.rating >= 4")
    long countHappyTenantsByAdmin(@Param("email") String email);

    @Query("SELECT COUNT(r) FROM Review r")
    long countAllReviews();

    @Query("SELECT COUNT(r) FROM Review r WHERE r.pg.admin.email = :email")
    long countReviewsByAdmin(@Param("email") String email);

    @Query("SELECT r FROM Review r WHERE r.pg.id = :pgId")
    List<Review> findByPgId(@Param("pgId") Long pgId);

    // ── Analytics ke liye naye queries ───────────────────────────────────────

    // Rating distribution — 1★ se 5★ tak count
    @Query("SELECT r.rating, COUNT(r) FROM Review r GROUP BY r.rating ORDER BY r.rating")
    List<Object[]> getRatingDistribution();

    // Rating distribution — Admin ke PGs ke liye
    @Query("SELECT r.rating, COUNT(r) FROM Review r WHERE r.pg.admin.email = :email GROUP BY r.rating ORDER BY r.rating")
    List<Object[]> getRatingDistributionByAdmin(@Param("email") String email);

    // Average rating — overall
    @Query("SELECT AVG(r.rating) FROM Review r")
    Double getAverageRating();

    // Average rating — Admin ke PGs ke liye
    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.pg.admin.email = :email")
    Double getAverageRatingByAdmin(@Param("email") String email);
}