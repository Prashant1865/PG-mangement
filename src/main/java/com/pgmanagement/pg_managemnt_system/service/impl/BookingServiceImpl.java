package com.pgmanagement.pg_managemnt_system.service.impl;

import com.pgmanagement.pg_managemnt_system.domain.BedStatus;
import com.pgmanagement.pg_managemnt_system.domain.BookingStatus;
import com.pgmanagement.pg_managemnt_system.dto.CreateBookingRequest;
import com.pgmanagement.pg_managemnt_system.entities.*;
import com.pgmanagement.pg_managemnt_system.repository.*;
import com.pgmanagement.pg_managemnt_system.service.BookingService;
import com.pgmanagement.pg_managemnt_system.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingServiceImpl implements BookingService {

    private static final Logger log = LogManager.getLogger(BookingServiceImpl.class);

    private final BookingRepository bookingRepository;
    private final UserRepository    userRepository;
    private final BedRepository     bedRepository;
    private final RoomRepository    roomRepository;
    private final EmailService      emailService;

    // ─── Existing: User booking create kare ─────────────────────────────────
    @Override
    @Caching(evict = {
            @CacheEvict(value = "dashboard-stats",  allEntries = true),
            @CacheEvict(value = "dashboard-charts", allEntries = true),
            @CacheEvict(value = "rooms",            allEntries = true),
    })
    public String createBooking(CreateBookingRequest request) {
        log.info("Creating booking — userId: {}, bedId: {}", request.getUserId(), request.getBedId());

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        Bed bed = bedRepository.findById(request.getBedId())
                .orElseThrow(() -> new RuntimeException("Bed not found"));

        if (bed.getStatus() == BedStatus.BOOKED) {
            throw new RuntimeException("Bed already booked");
        }

        Room room = bed.getRoom();
        Pg pg = room.getPg();
        PgCategory category = pg.getCategory();

        if (category != null) {
            String catName    = category.getName().trim().toUpperCase();
            String userGender = user.getGender() != null ? user.getGender().trim().toUpperCase() : "";
            if (catName.contains("GIRL") && !userGender.equals("FEMALE"))
                throw new RuntimeException("This PG is exclusively for female residents.");
            if (catName.contains("BOY") && !userGender.equals("MALE"))
                throw new RuntimeException("This PG is exclusively for male residents.");
        }

        Booking booking = Booking.builder()
                .user(user)
                .bed(bed)
                .checkInDate(request.getCheckInDate())
                .checkOutDate(request.getCheckOutDate())
                .status(BookingStatus.CONFIRMED)
                .build();

        bed.setStatus(BedStatus.BOOKED);
        bedRepository.save(bed);
        bookingRepository.save(booking);
        recalculateAvailableBeds(room);

        try { emailService.sendBookingConfirmationToUser(booking); }
        catch (Exception e) { log.error("Failed booking confirmation email: {}", e.getMessage()); }

        try { emailService.sendNewBookingAlertToAdmin(booking); }
        catch (Exception e) { log.error("Failed admin alert email: {}", e.getMessage()); }

        log.info("Booking created successfully — id: {}", booking.getId());
        return "Booking Successful | Booking ID: " + booking.getId();
    }

    // ─── Existing: User ke bookings list ────────────────────────────────────
    @Override
    public List<Booking> getUserBookings(Long userId) {
        log.info("Fetching bookings for userId: {}", userId);
        return bookingRepository.findByUserId(userId);
    }

    // ─── Existing: User khud cancel kare ────────────────────────────────────
    @Override
    @Caching(evict = {
            @CacheEvict(value = "dashboard-stats",  allEntries = true),
            @CacheEvict(value = "dashboard-charts", allEntries = true),
            @CacheEvict(value = "rooms",            allEntries = true),
    })
    public String cancelBooking(Long bookingId) {
        log.warn("User cancelling booking — id: {}", bookingId);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setStatus(BookingStatus.CANCELLED);
        Bed bed = booking.getBed();
        bed.setStatus(BedStatus.AVAILABLE);
        bedRepository.save(bed);
        bookingRepository.save(booking);
        recalculateAvailableBeds(bed.getRoom());

        try { emailService.sendBookingCancellationToUser(booking); }
        catch (Exception e) { log.error("Failed cancellation email: {}", e.getMessage()); }

        log.info("Booking cancelled by user — id: {}", bookingId);
        return "Booking Cancelled";
    }

    @Override
    public Booking getBookingById(Long bookingId) {
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found with ID: " + bookingId));
    }

    // ─── CHANGE 2: Admin kisi booking ko cancel kare ────────────────────────
    @Override
    @Caching(evict = {
            @CacheEvict(value = "dashboard-stats",  allEntries = true),
            @CacheEvict(value = "dashboard-charts", allEntries = true),
            @CacheEvict(value = "rooms",            allEntries = true),
    })
    public String cancelBookingByAdmin(Long bookingId, String reason, String adminEmail) {
        log.warn("Admin cancelling booking — id: {}, admin: {}", bookingId, adminEmail);

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found with ID: " + bookingId));

        // Agar booking already cancelled hai toh error do
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("This booking is already cancelled.");
        }

        // ─── PG Ownership Check ─────────────────────────────────────────────
        // ROLE_ADMIN sirf apne PG ki booking cancel kar sakta hai
        // ROLE_SUPER_ADMIN kisi bhi PG ki booking cancel kar sakta hai
        User adminUser = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new RuntimeException("Admin user not found: " + adminEmail));

        boolean isSuperAdmin = adminUser.getRole() != null &&
                adminUser.getRole().name().equals("ROLE_SUPER_ADMIN");

        if (!isSuperAdmin) {
            // Regular admin — check karo ki yeh booking unke PG ki hai
            Pg bookingPg = booking.getBed().getRoom().getPg();
            User pgAdmin = bookingPg.getAdmin();
            if (pgAdmin == null || !pgAdmin.getEmail().equals(adminEmail)) {
                log.warn("Admin {} tried to cancel booking {} which belongs to PG '{}' — ACCESS DENIED",
                        adminEmail, bookingId, bookingPg.getName());
                throw new RuntimeException("Access Denied: Aap sirf apne PG ki bookings cancel kar sakte hain.");
            }
        }
        // ────────────────────────────────────────────────────────────────────

        // Booking cancel karo
        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        // Bed free karo
        Bed bed = booking.getBed();
        bed.setStatus(BedStatus.AVAILABLE);
        bedRepository.save(bed);

        // Room ke available beds recalculate karo
        recalculateAvailableBeds(bed.getRoom());

        // ─── User ko cancellation email bhejo ───────────────────────────────
        try {
            emailService.sendBookingCancelledByAdminToUser(booking, reason);
            log.info("Admin cancellation email sent to user: {}", booking.getUser().getEmail());
        } catch (Exception e) {
            log.error("Failed to send admin cancellation email to user: {}", e.getMessage());
            // Email fail hone se booking cancel nahi rukegi — sirf log hoga
        }

        log.info("Booking {} cancelled by admin {} — reason: {}", bookingId, adminEmail, reason);
        return "Booking #" + bookingId + " cancelled successfully. Notification sent to " + booking.getUser().getEmail();
    }

    // ─── Vacancy Calendar ────────────────────────────────────────────────────
    @Override
    public List<Booking> getConfirmedBookingsForPg(Long pgId) {
        log.info("Fetching confirmed bookings for pgId: {}", pgId);
        return bookingRepository.findConfirmedBookingsByPgId(pgId);
    }

    @Override
    public List<Booking> getConfirmedBookingsForAdmin(String adminEmail) {
        log.info("Fetching confirmed bookings for admin: {}", adminEmail);
        return bookingRepository.findConfirmedBookingsByAdminEmail(adminEmail);
    }

    // ─── Helper ─────────────────────────────────────────────────────────────
    private void recalculateAvailableBeds(Room room) {
        long availCount = bedRepository.findByRoomId(room.getId())
                .stream()
                .filter(b -> b.getStatus() == BedStatus.AVAILABLE)
                .count();
        room.setAvailableBeds((int) availCount);
        roomRepository.save(room);
    }
}