package com.pgmanagement.pg_managemnt_system.service;

import com.pgmanagement.pg_managemnt_system.entities.Booking;

public interface EmailService {

    // ─── Existing methods (koi change nahi) ─────────────────────────────────

    /** User ko booking confirmation email */
    void sendBookingConfirmationToUser(Booking booking);

    /** PG Admin ko naya booking alert */
    void sendNewBookingAlertToAdmin(Booking booking);

    /** User ko booking cancellation email (user khud cancel kare) */
    void sendBookingCancellationToUser(Booking booking);

    /** Registration ke waqt OTP email */
    void sendRegistrationOtp(String toEmail, String name, String otp);

    /** Admin ne booking cancel ki — user ko email */
    void sendBookingCancelledByAdminToUser(Booking booking, String reason);

    // ─── NEW: Rent Reminder emails ───────────────────────────────────────────

    /**
     * Har mahine 1 tarikh ko — "Aapka rent due hai aaj"
     * Scheduler is method ko call karta hai.
     */
    void sendRentDueReminder(Booking booking);

    /**
     * Har mahine 25 tarikh ko — "5 din mein rent due hoga"
     * Advance warning taaki user prepare kar sake.
     */
    void sendAdvanceRentReminder(Booking booking);
}