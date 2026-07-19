package com.pgmanagement.pg_managemnt_system.controller;

import com.pgmanagement.pg_managemnt_system.dto.BookingResponse;
import com.pgmanagement.pg_managemnt_system.dto.CreateBookingRequest;
import com.pgmanagement.pg_managemnt_system.entities.Booking;
import com.pgmanagement.pg_managemnt_system.repository.UserRepository;
import com.pgmanagement.pg_managemnt_system.repository.PgRepository;
import com.pgmanagement.pg_managemnt_system.repository.BedRepository;
import com.pgmanagement.pg_managemnt_system.service.BookingService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/booking")
@RequiredArgsConstructor
public class BookingController {

    private static final Logger log = LogManager.getLogger(BookingController.class);

    private final BookingService  bookingService;
    private final UserRepository  userRepository;
    private final PgRepository    pgRepository;
    private final BedRepository   bedRepository;

    // ─── Helper: role check ──────────────────────────────────────────────────
    private boolean isAdminOrSuperAdmin(UserDetails ud) {
        return ud.getAuthorities().stream().anyMatch(a ->
                a.getAuthority().equals("ROLE_ADMIN") ||
                        a.getAuthority().equals("ROLE_SUPER_ADMIN"));
    }

    // ─── Helper: JWT email se DB user ka ID nikalo ───────────────────────────
    private Long getLoggedInUserId(UserDetails ud) {
        return userRepository.findByEmail(ud.getUsername())
                .orElseThrow(() -> new RuntimeException("Logged-in user not found"))
                .getId();
    }

    // ════════════════════════════════════════════════════════════════════════
    // POST /booking/create
    // FIX: Request mein jo userId aaya — check karo ki woh logged-in user ka
    //      hi ID hai. Koi aur ka ID deke booking nahi kar sakta.
    // ════════════════════════════════════════════════════════════════════════
    @PostMapping("/create")
    public ResponseEntity<?> createBooking(
            @RequestBody CreateBookingRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        Long loggedInUserId = getLoggedInUserId(userDetails);

        // Sirf apni booking kar sakte ho — dusre ka userId dena forbidden hai
        if (!loggedInUserId.equals(request.getUserId())) {
            log.warn("SECURITY: User {} tried to create booking for userId {}",
                    userDetails.getUsername(), request.getUserId());
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("Aap sirf apne liye booking kar sakte hain.");
        }

        log.info("Booking create — userId: {}, bedId: {}", request.getUserId(), request.getBedId());
        String result = bookingService.createBooking(request);
        log.info("Booking created: {}", result);
        return ResponseEntity.ok(result);
    }

    // ════════════════════════════════════════════════════════════════════════
    // GET /booking/user/{userId}
    // FIX: Sirf apni bookings dekh sakte ho. Admin/SuperAdmin kisi ki bhi
    //      dekh sakte hain (dashboard ke liye zaroori hai).
    // ════════════════════════════════════════════════════════════════════════
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserBookings(
            @PathVariable Long userId,
            @AuthenticationPrincipal UserDetails userDetails) {

        Long loggedInUserId = getLoggedInUserId(userDetails);
        boolean isAdmin = isAdminOrSuperAdmin(userDetails);

        // Normal user — sirf apni bookings dekh sakta hai
        if (!isAdmin && !loggedInUserId.equals(userId)) {
            log.warn("SECURITY: User {} tried to access bookings of userId {}",
                    userDetails.getUsername(), userId);
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("Aap sirf apni bookings dekh sakte hain.");
        }

        log.info("Fetching bookings for userId: {} by: {}", userId, userDetails.getUsername());
        List<BookingResponse> list = bookingService.getUserBookings(userId)
                .stream().map(BookingResponse::from).collect(Collectors.toList());
        log.info("Found {} bookings for userId: {}", list.size(), userId);
        return ResponseEntity.ok(list);
    }

    // ════════════════════════════════════════════════════════════════════════
    // GET /booking/search/{bookingId}
    // Already sahi tha — sirf apni booking ya admin dekh sakta hai
    // ════════════════════════════════════════════════════════════════════════
    @GetMapping("/search/{bookingId}")
    public ResponseEntity<?> getBookingById(
            @PathVariable Long bookingId,
            @AuthenticationPrincipal UserDetails userDetails) {

        log.info("Booking search — id: {}, by: {}", bookingId, userDetails.getUsername());
        Booking booking = bookingService.getBookingById(bookingId);

        boolean isAdmin = isAdminOrSuperAdmin(userDetails);
        boolean isOwner = userDetails.getUsername().equals(booking.getUser().getEmail());

        if (!isOwner && !isAdmin) {
            log.warn("SECURITY: Unauthorized booking access — id: {} by: {}", bookingId, userDetails.getUsername());
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied.");
        }

        return ResponseEntity.ok(BookingResponse.from(booking));
    }

    // ════════════════════════════════════════════════════════════════════════
    // PUT /booking/cancel/{bookingId}
    // FIX: Sirf booking ka owner cancel kar sakta hai.
    //      Pehle koi bhi kisi ki bhi booking cancel kar sakta tha!
    // ════════════════════════════════════════════════════════════════════════
    @PutMapping("/cancel/{bookingId}")
    public ResponseEntity<?> cancelBooking(
            @PathVariable Long bookingId,
            @AuthenticationPrincipal UserDetails userDetails) {

        Booking booking = bookingService.getBookingById(bookingId);
        boolean isOwner = userDetails.getUsername().equals(booking.getUser().getEmail());

        // SuperAdmin bhi user cancel endpoint se cancel kar sakta hai
        boolean isSuperAdmin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_SUPER_ADMIN"));

        if (!isOwner && !isSuperAdmin) {
            log.warn("SECURITY: User {} tried to cancel booking #{} owned by {}",
                    userDetails.getUsername(), bookingId, booking.getUser().getEmail());
            return ResponseEntity
                    .status(HttpStatus.FORBIDDEN)
                    .body("Aap sirf apni booking cancel kar sakte hain.");
        }

        log.warn("User cancel booking — id: {} by: {}", bookingId, userDetails.getUsername());
        return ResponseEntity.ok(bookingService.cancelBooking(bookingId));
    }


    // ════════════════════════════════════════════════════════════════════════
    @DeleteMapping("/{bookingId}/cancel-by-admin")
    public ResponseEntity<String> cancelBookingByAdmin(
            @PathVariable Long bookingId,
            @RequestParam(required = false, defaultValue = "") String reason,
            @AuthenticationPrincipal UserDetails userDetails) {

        log.warn("Admin cancel booking — id: {}, by: {}, reason: {}",
                bookingId, userDetails.getUsername(), reason);

        boolean isAdmin = isAdminOrSuperAdmin(userDetails);
        if (!isAdmin) {
            log.warn("SECURITY: Non-admin {} tried to cancel booking #{}", userDetails.getUsername(), bookingId);
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only admins can cancel bookings.");
        }

        String result = bookingService.cancelBookingByAdmin(bookingId, reason, userDetails.getUsername());
        log.info("Booking {} cancelled by admin {}", bookingId, userDetails.getUsername());
        return ResponseEntity.ok(result);
    }

    // ════════════════════════════════════════════════════════════════════════
    // GET /booking/pg/{pgId}/calendar
    // Vacancy Calendar — PG ke saare beds + unki future confirmed bookings
    // Admin/SuperAdmin use karte hain dashboard pe
    // ════════════════════════════════════════════════════════════════════════
    @GetMapping("/pg/{pgId}/calendar")
    public ResponseEntity<?> getPgCalendar(
            @PathVariable Long pgId,
            @AuthenticationPrincipal UserDetails userDetails) {

        log.info("Vacancy calendar — pgId: {}, by: {}", pgId, userDetails.getUsername());

        // Beds list (rooms ke through)
        List<com.pgmanagement.pg_managemnt_system.dto.BookingResponse> bookings =
                bookingService.getConfirmedBookingsForPg(pgId)
                        .stream()
                        .map(BookingResponse::from)
                        .collect(Collectors.toList());

        return ResponseEntity.ok(bookings);
    }

    // ════════════════════════════════════════════════════════════════════════
    // GET /booking/admin/calendar
    // Admin ke saare PGs ki confirmed bookings — calendar view ke liye
    // ════════════════════════════════════════════════════════════════════════
    @GetMapping("/admin/calendar")
    public ResponseEntity<?> getAdminCalendar(
            @AuthenticationPrincipal UserDetails userDetails) {

        log.info("Admin calendar — by: {}", userDetails.getUsername());

        List<BookingResponse> bookings =
                bookingService.getConfirmedBookingsForAdmin(userDetails.getUsername())
                        .stream()
                        .map(BookingResponse::from)
                        .collect(Collectors.toList());

        return ResponseEntity.ok(bookings);
    }
}