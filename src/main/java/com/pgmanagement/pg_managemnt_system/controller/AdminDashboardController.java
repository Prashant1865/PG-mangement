package com.pgmanagement.pg_managemnt_system.controller;

import com.pgmanagement.pg_managemnt_system.domain.USER_ROLE;
import com.pgmanagement.pg_managemnt_system.entities.User;
import com.pgmanagement.pg_managemnt_system.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.*;

@RestController
@RequestMapping("/admin/dashboard")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final PgRepository pgRepository;
    private final UserRepository userRepository;
    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final BedRepository bedRepository;
    private final ReviewRepository reviewRepository;
    private final ComplaintRepository complaintRepository;
    private final MaintenanceRepository maintenanceRepository;

    // ── Stats endpoint (unchanged) ────────────────────────────────────────────
    @Cacheable(value = "dashboard-stats", key = "#userDetails != null ? #userDetails.username : 'public'")
    @GetMapping("/stats")
    public Map<String, Object> getStats(@AuthenticationPrincipal UserDetails userDetails) {

        Map<String, Object> data = new HashMap<>();

        if (userDetails == null) {
            long totalUsers = userRepository.countByRole(USER_ROLE.ROLE_USER);
            long totalAdmins = userRepository.countByRole(USER_ROLE.ROLE_ADMIN);
            data.put("totalPg", pgRepository.count());
            data.put("totalUsers", totalUsers);
            data.put("totalAdmins", totalAdmins);
            data.put("totalRooms", roomRepository.count());
            data.put("totalBeds", bedRepository.count());
            data.put("totalBookings", bookingRepository.count());

            int currentWeekBookings = bookingRepository.countBookingsForWeek(LocalDate.now());
            int lastWeekBookings = bookingRepository.countBookingsForWeek(LocalDate.now().minusWeeks(1));
            int bookingChange = lastWeekBookings > 0
                    ? ((currentWeekBookings - lastWeekBookings) * 100) / lastWeekBookings : 0;
            data.put("weeklyBookings", currentWeekBookings);
            data.put("bookingChange", bookingChange);

            long totalReviews = reviewRepository.countAllReviews();
            long happyReviews = reviewRepository.countHappyTenants();
            int happyPercentage = totalReviews > 0 ? (int)((happyReviews * 100) / totalReviews) : 0;
            data.put("happyTenants", happyPercentage);
            return data;
        }

        String email = userDetails.getUsername();
        User user = userRepository.findByEmail(email).orElse(null);

        if (user != null && user.getRole() == USER_ROLE.ROLE_SUPER_ADMIN) {
            long totalUsers = userRepository.countByRole(USER_ROLE.ROLE_USER);
            long totalAdmins = userRepository.countByRole(USER_ROLE.ROLE_ADMIN);
            long totalSuperAdmins = userRepository.countByRole(USER_ROLE.ROLE_SUPER_ADMIN);
            data.put("totalPg", pgRepository.count());
            data.put("totalUsers", totalUsers);
            data.put("totalAdmins", totalAdmins);
            data.put("totalSuperAdmins", totalSuperAdmins);
            data.put("totalRooms", roomRepository.count());
            data.put("totalBeds", bedRepository.count());
            data.put("totalBookings", bookingRepository.count());

            int currentWeekBookings = bookingRepository.countBookingsForWeek(LocalDate.now());
            int lastWeekBookings = bookingRepository.countBookingsForWeek(LocalDate.now().minusWeeks(1));
            int bookingChange = lastWeekBookings > 0
                    ? ((currentWeekBookings - lastWeekBookings) * 100) / lastWeekBookings : 0;
            data.put("weeklyBookings", currentWeekBookings);
            data.put("bookingChange", bookingChange);

            long totalReviews = reviewRepository.countAllReviews();
            long happyReviews = reviewRepository.countHappyTenants();
            int happyPercentage = totalReviews > 0 ? (int)((happyReviews * 100) / totalReviews) : 0;
            data.put("happyTenants", happyPercentage);
        } else {
            long myPgs = pgRepository.findByAdminEmail(email).size();
            long myRooms = roomRepository.countByAdminEmail(email);
            long myBeds = bedRepository.countByAdminEmail(email);
            long myBookings = bookingRepository.countByAdminEmail(email);
            data.put("totalPg", myPgs);
            data.put("totalRooms", myRooms);
            data.put("totalBeds", myBeds);
            data.put("totalBookings", myBookings);

            int currentWeekBookings = bookingRepository.countBookingsForWeekByAdmin(email, LocalDate.now());
            int lastWeekBookings = bookingRepository.countBookingsForWeekByAdmin(email, LocalDate.now().minusWeeks(1));
            int bookingChange = lastWeekBookings > 0
                    ? ((currentWeekBookings - lastWeekBookings) * 100) / lastWeekBookings : 0;
            data.put("weeklyBookings", currentWeekBookings);
            data.put("bookingChange", bookingChange);

            long totalReviews = reviewRepository.countReviewsByAdmin(email);
            long happyReviews = reviewRepository.countHappyTenantsByAdmin(email);
            int happyPercentage = totalReviews > 0 ? (int)((happyReviews * 100) / totalReviews) : 0;
            data.put("happyTenants", happyPercentage);
        }

        return data;
    }

    // ── Charts endpoint — FULL IMPLEMENTATION ─────────────────────────────────
    @Cacheable(value = "dashboard-charts", key = "#userDetails != null ? #userDetails.username : 'public'")
    @GetMapping("/charts")
    public Map<String, Object> getChartsData(@AuthenticationPrincipal UserDetails userDetails) {

        Map<String, Object> data = new HashMap<>();
        LocalDate sixMonthsAgo = LocalDate.now().minusMonths(6).withDayOfMonth(1);

        String email = userDetails != null ? userDetails.getUsername() : null;
        User user = email != null ? userRepository.findByEmail(email).orElse(null) : null;
        boolean isSuperAdmin = user != null && user.getRole() == USER_ROLE.ROLE_SUPER_ADMIN;

        // ── 1. Month Labels (last 6 months) ──────────────────────────────────
        List<String> monthLabels = new ArrayList<>();
        List<Integer> monthNumbers = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            LocalDate m = LocalDate.now().minusMonths(i);
            monthLabels.add(m.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH));
            monthNumbers.add(m.getMonthValue());
        }
        data.put("monthLabels", monthLabels);

        // ── 2. Monthly Bookings (last 6 months) ──────────────────────────────
        List<Object[]> rawBookings = isSuperAdmin || email == null
                ? bookingRepository.getMonthlyBookingCounts(sixMonthsAgo)
                : bookingRepository.getMonthlyBookingCountsByAdmin(email, sixMonthsAgo);

        Map<Integer, Long> bookingMap = new HashMap<>();
        for (Object[] row : rawBookings) {
            bookingMap.put(((Number) row[0]).intValue(), ((Number) row[1]).longValue());
        }
        List<Long> monthlyBookings = new ArrayList<>();
        for (int month : monthNumbers) {
            monthlyBookings.add(bookingMap.getOrDefault(month, 0L));
        }
        data.put("monthlyBookings", monthlyBookings);

        // ── 3. Monthly Revenue (last 6 months) ───────────────────────────────
        List<Object[]> rawRevenue = isSuperAdmin || email == null
                ? bookingRepository.getMonthlyRevenue(sixMonthsAgo)
                : bookingRepository.getMonthlyRevenueByAdmin(email, sixMonthsAgo);

        Map<Integer, Double> revenueMap = new HashMap<>();
        for (Object[] row : rawRevenue) {
            revenueMap.put(((Number) row[0]).intValue(),
                    row[1] != null ? ((Number) row[1]).doubleValue() : 0.0);
        }
        List<Double> monthlyRevenue = new ArrayList<>();
        for (int month : monthNumbers) {
            monthlyRevenue.add(revenueMap.getOrDefault(month, 0.0));
        }
        data.put("monthlyRevenue", monthlyRevenue);

        // ── 4. Bed Occupancy ─────────────────────────────────────────────────
        long totalBeds, bookedBeds, availableBeds;
        if (isSuperAdmin || email == null) {
            totalBeds     = bedRepository.count();
            bookedBeds    = bedRepository.countBookedBeds();
            availableBeds = bedRepository.countAvailableBeds();
        } else {
            totalBeds     = bedRepository.countByAdminEmail(email);
            bookedBeds    = bedRepository.countBookedBedsByAdmin(email);
            availableBeds = bedRepository.countAvailableBedsByAdmin(email);
        }
        data.put("totalBeds", totalBeds);
        data.put("bookedBeds", bookedBeds);
        data.put("availableBeds", availableBeds);
        data.put("occupancyRate", totalBeds > 0 ? Math.round((bookedBeds * 100.0) / totalBeds) : 0);

        // ── 5. Complaint Status Breakdown ─────────────────────────────────────
        long openComplaints, inProgressComplaints, resolvedComplaints;
        if (isSuperAdmin || email == null) {
            openComplaints       = complaintRepository.countByStatus("OPEN");
            inProgressComplaints = complaintRepository.countByStatus("IN_PROGRESS");
            resolvedComplaints   = complaintRepository.countByStatus("RESOLVED");
        } else {
            openComplaints       = complaintRepository.countByAdminEmailAndStatus(email, "OPEN");
            inProgressComplaints = complaintRepository.countByAdminEmailAndStatus(email, "IN_PROGRESS");
            resolvedComplaints   = complaintRepository.countByAdminEmailAndStatus(email, "RESOLVED");
        }
        data.put("openComplaints", openComplaints);
        data.put("inProgressComplaints", inProgressComplaints);
        data.put("resolvedComplaints", resolvedComplaints);

        // ── 6. Maintenance Status Breakdown ──────────────────────────────────
        long openMaintenance, inProgressMaintenance, completedMaintenance;
        if (isSuperAdmin || email == null) {
            openMaintenance       = maintenanceRepository.countByStatus("OPEN");
            inProgressMaintenance = maintenanceRepository.countByStatus("IN_PROGRESS");
            completedMaintenance  = maintenanceRepository.countByStatus("COMPLETED");
        } else {
            openMaintenance       = maintenanceRepository.countByAdminEmailAndStatusStr(email, "OPEN");
            inProgressMaintenance = maintenanceRepository.countByAdminEmailAndStatusStr(email, "IN_PROGRESS");
            completedMaintenance  = maintenanceRepository.countByAdminEmailAndStatusStr(email, "COMPLETED");
        }
        data.put("openMaintenance", openMaintenance);
        data.put("inProgressMaintenance", inProgressMaintenance);
        data.put("completedMaintenance", completedMaintenance);

        // ── 7. Rating Distribution (1★ to 5★ count) ──────────────────────────
        List<Object[]> rawRatings = isSuperAdmin || email == null
                ? reviewRepository.getRatingDistribution()
                : reviewRepository.getRatingDistributionByAdmin(email);

        Map<Integer, Long> ratingMap = new HashMap<>();
        for (Object[] row : rawRatings) {
            ratingMap.put(((Number) row[0]).intValue(), ((Number) row[1]).longValue());
        }
        List<Long> ratingDistribution = new ArrayList<>();
        for (int star = 1; star <= 5; star++) {
            ratingDistribution.add(ratingMap.getOrDefault(star, 0L));
        }
        data.put("ratingDistribution", ratingDistribution);

        // ── 8. Average Rating ─────────────────────────────────────────────────
        Double avgRating = isSuperAdmin || email == null
                ? reviewRepository.getAverageRating()
                : reviewRepository.getAverageRatingByAdmin(email);
        data.put("averageRating", avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0);

        // ── 9. Total Revenue (all time) ──────────────────────────────────────
        double totalRevenue = monthlyRevenue.stream().mapToDouble(Double::doubleValue).sum();
        data.put("totalRevenue", totalRevenue);

        return data;
    }
}