package com.pgmanagement.pg_managemnt_system.repository;

import com.pgmanagement.pg_managemnt_system.entities.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RoomRepository extends JpaRepository<Room, Long> {

    List<Room> findByPgId(Long pgId);

    // ✅ Specific admin ke saare rooms count
    @Query("SELECT COUNT(r) FROM Room r WHERE r.pg.admin.email = :email")
    long countByAdminEmail(@Param("email") String email);


    boolean existsByPgIdAndRoomNumber(Long pgId, String roomNumber);
}