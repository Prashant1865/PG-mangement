package com.pgmanagement.pg_managemnt_system.repository;

import com.pgmanagement.pg_managemnt_system.domain.BookingStatus;
import com.pgmanagement.pg_managemnt_system.entities.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserId(Long userId);

    Optional<Booking> findByBedIdAndStatus(Long bedId, BookingStatus status);

    List<Booking> findByBedId(Long bedId);

    List<Booking> findByBedRoomId(Long roomId);

    List<Booking> findByStatus(BookingStatus status);

    @Query("SELECT COUNT(b) > 0 FROM Booking b " +
            "WHERE b.user.id = :userId " +
            "AND b.bed.room.pg.id = :pgId " +
            "AND b.status = 'CONFIRMED'")
    boolean existsByUserIdAndPgId(@Param("userId") Long userId,
                                  @Param("pgId") Long pgId);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.bed.room.pg.admin.email = :email")
    long countByAdminEmail(@Param("email") String email);

    // ✅ Monthly bookings — last 6 months (month number + count)
    @Query("SELECT MONTH(b.checkInDate), COUNT(b) FROM Booking b " +
            "WHERE b.checkInDate >= :startDate AND b.status = 'CONFIRMED' " +
            "GROUP BY MONTH(b.checkInDate) ORDER BY MONTH(b.checkInDate)")
    List<Object[]> getMonthlyBookingCounts(@Param("startDate") java.time.LocalDate startDate);

    // ✅ Monthly revenue — last 6 months
    @Query("SELECT MONTH(b.checkInDate), SUM(b.bed.room.pg.price) FROM Booking b " +
            "WHERE b.checkInDate >= :startDate AND b.status = 'CONFIRMED' " +
            "GROUP BY MONTH(b.checkInDate) ORDER BY MONTH(b.checkInDate)")
    List<Object[]> getMonthlyRevenue(@Param("startDate") java.time.LocalDate startDate);

    // ✅ Admin ke liye monthly bookings
    @Query("SELECT MONTH(b.checkInDate), COUNT(b) FROM Booking b " +
            "WHERE b.bed.room.pg.admin.email = :email " +
            "AND b.checkInDate >= :startDate AND b.status = 'CONFIRMED' " +
            "GROUP BY MONTH(b.checkInDate) ORDER BY MONTH(b.checkInDate)")
    List<Object[]> getMonthlyBookingCountsByAdmin(@Param("email") String email,
                                                  @Param("startDate") java.time.LocalDate startDate);

    // ✅ Admin ke liye monthly revenue
    @Query("SELECT MONTH(b.checkInDate), SUM(b.bed.room.pg.price) FROM Booking b " +
            "WHERE b.bed.room.pg.admin.email = :email " +
            "AND b.checkInDate >= :startDate AND b.status = 'CONFIRMED' " +
            "GROUP BY MONTH(b.checkInDate) ORDER BY MONTH(b.checkInDate)")
    List<Object[]> getMonthlyRevenueByAdmin(@Param("email") String email,
                                            @Param("startDate") java.time.LocalDate startDate);

    @Query("SELECT COUNT(b) FROM Booking b WHERE WEEK(b.checkInDate) = WEEK(:date) AND YEAR(b.checkInDate) = YEAR(:date)")
    int countBookingsForWeek(@Param("date") LocalDate date);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.bed.room.pg.admin.email = :email AND WEEK(b.checkInDate) = WEEK(:date) AND YEAR(b.checkInDate) = YEAR(:date)")
    int countBookingsForWeekByAdmin(@Param("email") String email, @Param("date") LocalDate date);

    // ── Vacancy Calendar: PG ke saare beds + unki bookings ───────────────────
    @Query("SELECT b FROM Booking b " +
            "WHERE b.bed.room.pg.id = :pgId " +
            "AND b.status = 'CONFIRMED' " +
            "ORDER BY b.checkInDate ASC")
    List<Booking> findConfirmedBookingsByPgId(@Param("pgId") Long pgId);

    // Admin ke saare PGs ki confirmed bookings
    @Query("SELECT b FROM Booking b " +
            "WHERE b.bed.room.pg.admin.email = :email " +
            "AND b.status = 'CONFIRMED' " +
            "ORDER BY b.checkInDate ASC")
    List<Booking> findConfirmedBookingsByAdminEmail(@Param("email") String email);

}