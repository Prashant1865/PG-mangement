package com.pgmanagement.pg_managemnt_system.service;

import com.pgmanagement.pg_managemnt_system.dto.CreateBookingRequest;
import com.pgmanagement.pg_managemnt_system.entities.Booking;

import java.util.List;

public interface BookingService {

    String createBooking(CreateBookingRequest request);

    List<Booking> getUserBookings(Long userId);

    // User khud cancel kare (existing)
    String cancelBooking(Long bookingId);

    Booking getBookingById(Long bookingId);

    // ─── CHANGE 2: Admin kisi bhi booking ko cancel kar sake ────────────────
    /**
     * Admin kisi booking ko cancel kare.
     * Cancel hone par user ko email automatically jayegi.
     *
     * @param bookingId  Cancel karni wali booking ID
     * @param reason     Cancellation ka reason (email mein show hoga)
     * @param adminEmail Admin ki email (logging ke liye)
     */
    String cancelBookingByAdmin(Long bookingId, String reason, String adminEmail);

    // Vacancy Calendar
    List<Booking> getConfirmedBookingsForPg(Long pgId);
    List<Booking> getConfirmedBookingsForAdmin(String adminEmail);
}