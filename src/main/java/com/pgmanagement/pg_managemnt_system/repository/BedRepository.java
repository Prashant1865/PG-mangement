package com.pgmanagement.pg_managemnt_system.repository;

import com.pgmanagement.pg_managemnt_system.entities.Bed;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BedRepository extends JpaRepository<Bed, Long> {

    List<Bed> findByRoomId(Long roomId);

    @Query("SELECT COUNT(b) FROM Bed b WHERE b.room.pg.admin.email = :email")
    long countByAdminEmail(@Param("email") String email);

    // ✅ Total booked beds count
    @Query("SELECT COUNT(b) FROM Bed b WHERE b.status = 'BOOKED'")
    long countBookedBeds();

    // ✅ Total available beds count
    @Query("SELECT COUNT(b) FROM Bed b WHERE b.status = 'AVAILABLE'")
    long countAvailableBeds();

    // ✅ Admin ke booked beds
    @Query("SELECT COUNT(b) FROM Bed b WHERE b.room.pg.admin.email = :email AND b.status = 'BOOKED'")
    long countBookedBedsByAdmin(@Param("email") String email);

    // ✅ Admin ke available beds
    @Query("SELECT COUNT(b) FROM Bed b WHERE b.room.pg.admin.email = :email AND b.status = 'AVAILABLE'")
    long countAvailableBedsByAdmin(@Param("email") String email);
}