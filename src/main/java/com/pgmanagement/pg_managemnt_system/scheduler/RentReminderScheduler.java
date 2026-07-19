package com.pgmanagement.pg_managemnt_system.scheduler;

import com.pgmanagement.pg_managemnt_system.domain.BookingStatus;
import com.pgmanagement.pg_managemnt_system.entities.Booking;
import com.pgmanagement.pg_managemnt_system.repository.BookingRepository;
import com.pgmanagement.pg_managemnt_system.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class RentReminderScheduler {

    private static final Logger log = LogManager.getLogger(RentReminderScheduler.class);

    private final BookingRepository bookingRepository;
    private final EmailService emailService;

    /**
     * Har mahine 1 tarikh ko subah 9 baje chalega.
     * Saare CONFIRMED bookings ke users ko reminder email.
     */
    @Scheduled(cron = "0 0 9 1 * ?")
    public void sendMonthlyRentReminders() {
        log.info("=== Monthly Rent Reminder Job STARTED ===");

        List<Booking> confirmedBookings = bookingRepository.findByStatus(BookingStatus.CONFIRMED);

        if (confirmedBookings.isEmpty()) {
            log.info("Koi confirmed booking nahi mili. Job complete.");
            return;
        }

        log.info("Total {} confirmed bookings mili. Reminder emails bhej rahe hain...", confirmedBookings.size());

        int successCount = 0;
        int failCount = 0;

        for (Booking booking : confirmedBookings) {
            try {
                emailService.sendRentDueReminder(booking);
                successCount++;
                log.info("Rent reminder sent to: {}", booking.getUser().getEmail());
            } catch (Exception e) {
                failCount++;
                log.error("Rent reminder FAILED for userId={}, bookingId={}: {}",
                        booking.getUser().getId(), booking.getId(), e.getMessage());
                // Ek email fail hone se baaki nahi rukenge
            }
        }

        log.info("=== Monthly Rent Reminder Job DONE === Success: {}, Failed: {}", successCount, failCount);
    }

    /**
     * 5 din pehle advance warning — har mahine 25 tarikh ko.
     * "Aapka rent 1 tarikh ko due hai" — advance notice.
     */
    @Scheduled(cron = "0 0 9 25 * ?")
    public void sendAdvanceRentReminders() {
        log.info("=== Advance Rent Reminder Job STARTED (25th of month) ===");

        List<Booking> confirmedBookings = bookingRepository.findByStatus(BookingStatus.CONFIRMED);

        if (confirmedBookings.isEmpty()) {
            log.info("Koi confirmed booking nahi. Job complete.");
            return;
        }

        int successCount = 0;
        int failCount = 0;

        for (Booking booking : confirmedBookings) {
            try {
                emailService.sendAdvanceRentReminder(booking);
                successCount++;
            } catch (Exception e) {
                failCount++;
                log.error("Advance reminder FAILED for userId={}: {}", booking.getUser().getId(), e.getMessage());
            }
        }

        log.info("=== Advance Rent Reminder Job DONE === Success: {}, Failed: {}", successCount, failCount);
    }
}