package com.pgmanagement.pg_managemnt_system.service.impl;

import com.pgmanagement.pg_managemnt_system.entities.Booking;
import com.pgmanagement.pg_managemnt_system.service.EmailService;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
public class EmailServiceImpl implements EmailService {

    private static final Logger log = LogManager.getLogger(EmailServiceImpl.class);
    private final JavaMailSender mailSender;

    private static final DateTimeFormatter DATE_FMT  = DateTimeFormatter.ofPattern("dd MMM yyyy");
    private static final DateTimeFormatter MONTH_FMT = DateTimeFormatter.ofPattern("MMMM yyyy");
    private static final String FROM_EMAIL = "habitapvtltd@gmail.com";
    private static final String APP_NAME   = "Habita PG Management";

    // ─── Shared HTML wrapper ─────────────────────────────────────────────────
    private String htmlWrap(String accentColor, String headerEmoji, String headerTitle, String bodyHtml) {
        return "<!DOCTYPE html><html><head><meta charset='UTF-8'>" +
                "<style>" +
                "body{margin:0;padding:0;background:#F3F4F6;font-family:Arial,sans-serif;}" +
                ".wrap{max-width:600px;margin:32px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);}" +
                ".header{background:" + accentColor + ";padding:32px 40px;text-align:center;}" +
                ".header-emoji{font-size:48px;display:block;margin-bottom:8px;}" +
                ".header h1{margin:0;color:#fff;font-size:22px;font-weight:700;}" +
                ".body{padding:32px 40px;}" +
                ".row-table{width:100%;border-collapse:collapse;margin:16px 0;}" +
                ".row-table tr{border-bottom:1px solid #F3F4F6;}" +
                ".row-table tr:last-child{border-bottom:none;}" +
                ".row-table td{padding:10px 4px;font-size:14px;}" +
                ".row-table .lbl{color:#6B7280;width:40%;}" +
                ".row-table .val{color:#111827;font-weight:600;}" +
                ".card{background:#F9FAFB;border-radius:8px;padding:20px 24px;margin:20px 0;border-left:4px solid " + accentColor + ";}" +
                ".card-title{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:" + accentColor + ";margin-bottom:12px;}" +
                ".badge{display:inline-block;background:" + accentColor + ";color:#fff;padding:4px 14px;border-radius:20px;font-size:13px;font-weight:700;}" +
                ".footer{background:#F9FAFB;padding:20px 40px;text-align:center;font-size:12px;color:#9CA3AF;border-top:1px solid #F3F4F6;}" +
                "p{color:#374151;line-height:1.7;font-size:15px;}" +
                "strong{color:#111827;}" +
                "</style></head><body>" +
                "<div class='wrap'>" +
                "<div class='header'>" +
                "<span class='header-emoji'>" + headerEmoji + "</span>" +
                "<h1>" + headerTitle + "</h1>" +
                "</div>" +
                "<div class='body'>" + bodyHtml + "</div>" +
                "<div class='footer'>" + APP_NAME + " &nbsp;|&nbsp; Yeh ek automated email hai, reply mat karein.<br/>" +
                "&#169; 2025 Habita Pvt. Ltd. All rights reserved.</div>" +
                "</div></body></html>";
    }

    // ─── Helper: HTML MimeMessage bhejo ─────────────────────────────────────
    private void sendHtml(String to, String subject, String htmlBody) throws MessagingException {
        MimeMessage mime = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mime, true, "UTF-8");
        helper.setFrom(FROM_EMAIL);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlBody, true);
        mailSender.send(mime);
    }

    // ════════════════════════════════════════════════════════════════════════
    // Registration OTP
    // ════════════════════════════════════════════════════════════════════════

    @Async("emailTaskExecutor")
    @Override
    public void sendRegistrationOtp(String toEmail, String name, String otp) {
        try {
            String body = htmlWrap(
                    "#4F46E5", "&#128272;", "Email Verification OTP",
                    "<p>Hello <strong>" + name + "</strong>,</p>" +
                            "<p>Aapne <strong>" + APP_NAME + "</strong> par registration ki request di hai.<br/>" +
                            "Neeche diya gaya OTP enter karein apni email verify karne ke liye:</p>" +
                            "<div style='text-align:center;margin:28px 0;'>" +
                            "<div style='display:inline-block;background:#EEF2FF;border:2px dashed #4F46E5;border-radius:12px;padding:16px 40px;'>" +
                            "<div style='font-size:36px;font-weight:900;letter-spacing:8px;color:#4F46E5;'>" + otp + "</div>" +
                            "</div></div>" +
                            "<p style='font-size:13px;color:#6B7280;'>&#9200; Yeh OTP <strong>10 minutes</strong> ke liye valid hai.<br/>" +
                            "&#128274; Isse kisi ke saath share mat karein.</p>" +
                            "<p style='font-size:13px;color:#9CA3AF;'>Agar aapne yeh request nahi ki toh is email ko ignore karein.</p>"
            );
            sendHtml(toEmail, "🔐 " + APP_NAME + " — Verification OTP: " + otp, body);
            log.info("Registration OTP sent to: {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send OTP to {}: {}", toEmail, e.getMessage(), e);
            throw new RuntimeException(e);
        }
    }

    // ════════════════════════════════════════════════════════════════════════
    // Booking Confirmation — User ko
    // ════════════════════════════════════════════════════════════════════════

    @Async("emailTaskExecutor")
    @Override
    public void sendBookingConfirmationToUser(Booking booking) {
        try {
            String pgName   = booking.getBed().getRoom().getPg().getName();
            String pgAddr   = booking.getBed().getRoom().getPg().getAddress() != null
                    ? booking.getBed().getRoom().getPg().getAddress() : "";
            String pgCity   = booking.getBed().getRoom().getPg().getCity() != null
                    ? booking.getBed().getRoom().getPg().getCity() : "";
            String roomNo   = booking.getBed().getRoom().getRoomNumber();
            String bedNo    = booking.getBed().getBedNumber() != null
                    ? booking.getBed().getBedNumber() : String.valueOf(booking.getBed().getId());
            String checkIn  = booking.getCheckInDate()  != null ? booking.getCheckInDate().format(DATE_FMT)  : "N/A";
            String checkOut = booking.getCheckOutDate() != null ? booking.getCheckOutDate().format(DATE_FMT) : "N/A";
            Double rent     = booking.getBed().getRoom().getPg().getPrice();
            String rentStr  = rent != null ? "&#8377;" + String.format("%.0f", rent) + "/month" : "N/A";
            String userName = booking.getUser().getName();
            String location = pgAddr + (pgCity.isBlank() ? "" : ", " + pgCity);

            String body = htmlWrap(
                    "#10B981", "&#127881;", "Booking Confirmed!",
                    "<p>Hello <strong>" + userName + "</strong>,</p>" +
                            "<p>Aapki booking confirm ho gayi hai! Neeche aapki booking ki poori details hain.</p>" +

                            "<div class='card'>" +
                            "<div class='card-title'>&#128203; Booking Details</div>" +
                            "<table class='row-table'>" +
                            "<tr><td class='lbl'>Booking ID</td><td class='val'><span class='badge'>#" + booking.getId() + "</span></td></tr>" +
                            "<tr><td class='lbl'>Status</td><td class='val' style='color:#10B981;'>&#10003; CONFIRMED</td></tr>" +
                            "<tr><td class='lbl'>PG Name</td><td class='val'>" + pgName + "</td></tr>" +
                            "<tr><td class='lbl'>Location</td><td class='val'>" + location + "</td></tr>" +
                            "<tr><td class='lbl'>Room Number</td><td class='val'>" + roomNo + "</td></tr>" +
                            "<tr><td class='lbl'>Bed Number</td><td class='val'>" + bedNo + "</td></tr>" +
                            "<tr><td class='lbl'>Check-In</td><td class='val'>" + checkIn + "</td></tr>" +
                            "<tr><td class='lbl'>Check-Out</td><td class='val'>" + checkOut + "</td></tr>" +
                            "<tr><td class='lbl'>Monthly Rent</td><td class='val' style='color:#10B981;font-size:16px;'>" + rentStr + "</td></tr>" +
                            "</table></div>" +

                            "<p>Koi bhi sawal ya problem ho toh seedha apne PG admin se contact karein.<br/>" +
                            "<strong>&#128274; Apna Booking ID (#" + booking.getId() + ") save kar ke rakhein</strong> — future mein zarurat padegi.</p>" +
                            "<p style='font-size:13px;color:#6B7280;'>Aap apni sab bookings 'My Bookings' section mein dekh sakte hain.</p>"
            );

            sendHtml(
                    booking.getUser().getEmail(),
                    "✅ Booking Confirmed — " + pgName + " | Booking #" + booking.getId(),
                    body
            );
            log.info("Booking confirmation sent to: {}", booking.getUser().getEmail());

        } catch (Exception e) {
            log.error("Booking confirmation email failed for booking #{}: {}", booking.getId(), e.getMessage());
        }
    }

    // ════════════════════════════════════════════════════════════════════════
    // New Booking Alert — Admin ko
    // ════════════════════════════════════════════════════════════════════════

    @Async("emailTaskExecutor")
    @Override
    public void sendNewBookingAlertToAdmin(Booking booking) {
        try {
            String adminEmail  = booking.getBed().getRoom().getPg().getAdmin().getEmail();
            String pgName      = booking.getBed().getRoom().getPg().getName();
            String tenantName  = booking.getUser().getName();
            String tenantEmail = booking.getUser().getEmail();
            String checkIn     = booking.getCheckInDate() != null ? booking.getCheckInDate().format(DATE_FMT) : "N/A";

            String body = htmlWrap(
                    "#F59E0B", "&#128276;", "New Booking Alert",
                    "<p>Aapke PG <strong>" + pgName + "</strong> mein nayi booking aayi hai!</p>" +

                            "<div class='card'>" +
                            "<div class='card-title'>&#128203; Booking Details</div>" +
                            "<table class='row-table'>" +
                            "<tr><td class='lbl'>Booking ID</td><td class='val'><span class='badge'>#" + booking.getId() + "</span></td></tr>" +
                            "<tr><td class='lbl'>Tenant Name</td><td class='val'>" + tenantName + "</td></tr>" +
                            "<tr><td class='lbl'>Tenant Email</td><td class='val'>" + tenantEmail + "</td></tr>" +
                            "<tr><td class='lbl'>PG Name</td><td class='val'>" + pgName + "</td></tr>" +
                            "<tr><td class='lbl'>Room</td><td class='val'>" + booking.getBed().getRoom().getRoomNumber() + "</td></tr>" +
                            "<tr><td class='lbl'>Bed</td><td class='val'>" + booking.getBed().getId() + "</td></tr>" +
                            "<tr><td class='lbl'>Check-In</td><td class='val'>" + checkIn + "</td></tr>" +
                            "</table></div>" +

                            "<p>Admin dashboard mein jaake full details dekhein aur manage karein.</p>"
            );

            sendHtml(adminEmail, "🔔 New Booking — " + pgName + " | #" + booking.getId(), body);
            log.info("New booking alert sent to admin: {}", adminEmail);

        } catch (Exception e) {
            log.error("Admin alert email failed for booking #{}: {}", booking.getId(), e.getMessage());
        }
    }

    // ════════════════════════════════════════════════════════════════════════
    // Booking Cancellation — User ne khud cancel kiya
    // ════════════════════════════════════════════════════════════════════════

    @Async("emailTaskExecutor")
    @Override
    public void sendBookingCancellationToUser(Booking booking) {
        try {
            String pgName = booking.getBed().getRoom().getPg().getName();

            String body = htmlWrap(
                    "#EF4444", "&#10060;", "Booking Cancelled",
                    "<p>Hello <strong>" + booking.getUser().getName() + "</strong>,</p>" +
                            "<p>Aapki booking successfully cancel ho gayi hai.</p>" +

                            "<div class='card'>" +
                            "<div class='card-title'>&#128203; Cancelled Booking</div>" +
                            "<table class='row-table'>" +
                            "<tr><td class='lbl'>Booking ID</td><td class='val'>#" + booking.getId() + "</td></tr>" +
                            "<tr><td class='lbl'>PG Name</td><td class='val'>" + pgName + "</td></tr>" +
                            "<tr><td class='lbl'>Status</td><td class='val' style='color:#EF4444;'>CANCELLED</td></tr>" +
                            "</table></div>" +

                            "<p>Agar yeh galti se hua hai toh please dobara booking karein.<br/>" +
                            "Koi sawal ho toh support se contact karein.</p>"
            );

            sendHtml(booking.getUser().getEmail(), "❌ Booking Cancelled — #" + booking.getId(), body);
            log.info("Cancellation email sent to: {}", booking.getUser().getEmail());

        } catch (Exception e) {
            log.error("Cancellation email failed for booking #{}: {}", booking.getId(), e.getMessage());
        }
    }

    // ════════════════════════════════════════════════════════════════════════
    // Admin ne cancel kiya — User ko
    // ════════════════════════════════════════════════════════════════════════

    @Async("emailTaskExecutor")
    @Override
    public void sendBookingCancelledByAdminToUser(Booking booking, String reason) {
        try {
            String pgName    = booking.getBed().getRoom().getPg().getName();
            String reasonTxt = (reason != null && !reason.isBlank()) ? reason : "No specific reason provided.";

            String body = htmlWrap(
                    "#F59E0B", "&#9888;", "Booking Cancelled by Admin",
                    "<p>Hello <strong>" + booking.getUser().getName() + "</strong>,</p>" +
                            "<p>Aapki booking PG admin ke dwara cancel kar di gayi hai. Hume khed hai is inconvenience ke liye.</p>" +

                            "<div class='card'>" +
                            "<div class='card-title'>&#128203; Cancellation Details</div>" +
                            "<table class='row-table'>" +
                            "<tr><td class='lbl'>Booking ID</td><td class='val'>#" + booking.getId() + "</td></tr>" +
                            "<tr><td class='lbl'>PG Name</td><td class='val'>" + pgName + "</td></tr>" +
                            "<tr><td class='lbl'>Reason</td><td class='val' style='color:#D97706;'>" + reasonTxt + "</td></tr>" +
                            "<tr><td class='lbl'>Status</td><td class='val' style='color:#EF4444;'>CANCELLED</td></tr>" +
                            "</table></div>" +

                            "<p>Koi aur sawal ho toh PG se directly contact karein ya doosri jagah booking try karein.</p>"
            );

            sendHtml(
                    booking.getUser().getEmail(),
                    "⚠️ Booking Cancelled by Admin — " + pgName + " | #" + booking.getId(),
                    body
            );
            log.info("Admin cancellation email sent to: {}", booking.getUser().getEmail());

        } catch (Exception e) {
            log.error("Admin cancellation email failed for booking #{}: {}", booking.getId(), e.getMessage());
        }
    }

    // ════════════════════════════════════════════════════════════════════════
    // Rent Due Reminder — 1 tarikh ko
    // ════════════════════════════════════════════════════════════════════════

    @Async("emailTaskExecutor")
    @Override
    public void sendRentDueReminder(Booking booking) {
        try {
            String pgName    = booking.getBed().getRoom().getPg().getName();
            String pgAddress = booking.getBed().getRoom().getPg().getAddress() != null
                    ? booking.getBed().getRoom().getPg().getAddress() : "";
            String roomNo    = booking.getBed().getRoom().getRoomNumber();
            Double rent      = booking.getBed().getRoom().getPg().getPrice();
            String monthYear = LocalDate.now().format(MONTH_FMT);
            String rentStr   = rent != null ? "&#8377;" + String.format("%.0f", rent) : "N/A";

            String body = htmlWrap(
                    "#3B82F6", "&#127968;", "Rent Due Today — " + monthYear,
                    "<p>Hello <strong>" + booking.getUser().getName() + "</strong>,</p>" +
                            "<p>Aapka <strong>" + monthYear + "</strong> ka rent aaj due hai.</p>" +

                            "<div class='card'>" +
                            "<div class='card-title'>&#128203; Rent Details</div>" +
                            "<table class='row-table'>" +
                            "<tr><td class='lbl'>PG Name</td><td class='val'>" + pgName + "</td></tr>" +
                            "<tr><td class='lbl'>Address</td><td class='val'>" + pgAddress + "</td></tr>" +
                            "<tr><td class='lbl'>Room</td><td class='val'>" + roomNo + "</td></tr>" +
                            "<tr><td class='lbl'>Booking ID</td><td class='val'>#" + booking.getId() + "</td></tr>" +
                            "<tr><td class='lbl'>Amount Due</td><td class='val' style='color:#3B82F6;font-size:16px;'>" + rentStr + "/month</td></tr>" +
                            "<tr><td class='lbl'>Due Date</td><td class='val' style='color:#EF4444;'>Aaj (1 " + monthYear + ")</td></tr>" +
                            "</table></div>" +

                            "<p>Samay par rent pay karein taaki koi problem na aaye.<br/>" +
                            "Koi dikkat ho toh apne PG admin se baat karein.</p>"
            );

            sendHtml(
                    booking.getUser().getEmail(),
                    "🏠 Rent Due Today — " + pgName + " | " + monthYear,
                    body
            );
            log.info("Rent due reminder sent to: {} for booking #{}", booking.getUser().getEmail(), booking.getId());

        } catch (Exception e) {
            log.error("Rent due reminder FAILED for booking #{}: {}", booking.getId(), e.getMessage());
            throw new RuntimeException(e);
        }
    }

    // ════════════════════════════════════════════════════════════════════════
    // Advance Rent Reminder — 25 tarikh ko
    // ════════════════════════════════════════════════════════════════════════

    @Async("emailTaskExecutor")
    @Override
    public void sendAdvanceRentReminder(Booking booking) {
        try {
            String pgName    = booking.getBed().getRoom().getPg().getName();
            String roomNo    = booking.getBed().getRoom().getRoomNumber();
            Double rent      = booking.getBed().getRoom().getPg().getPrice();
            String nextMonth = LocalDate.now().plusMonths(1).format(MONTH_FMT);
            String rentStr   = rent != null ? "&#8377;" + String.format("%.0f", rent) : "N/A";

            String body = htmlWrap(
                    "#8B5CF6", "&#128197;", "Rent Reminder — 5 Din Mein Due Hoga",
                    "<p>Hello <strong>" + booking.getUser().getName() + "</strong>,</p>" +
                            "<p>Yeh ek advance reminder hai — aapka <strong>" + nextMonth + "</strong> ka rent " +
                            "<strong>5 din mein (1 tarikh ko)</strong> due hoga.</p>" +

                            "<div class='card'>" +
                            "<div class='card-title'>&#128203; Upcoming Rent</div>" +
                            "<table class='row-table'>" +
                            "<tr><td class='lbl'>PG Name</td><td class='val'>" + pgName + "</td></tr>" +
                            "<tr><td class='lbl'>Room</td><td class='val'>" + roomNo + "</td></tr>" +
                            "<tr><td class='lbl'>Booking ID</td><td class='val'>#" + booking.getId() + "</td></tr>" +
                            "<tr><td class='lbl'>Amount</td><td class='val' style='color:#8B5CF6;font-size:16px;'>" + rentStr + "/month</td></tr>" +
                            "<tr><td class='lbl'>Due On</td><td class='val'>1 " + nextMonth + "</td></tr>" +
                            "</table></div>" +

                            "<p>Please samay par payment prepare kar lein.</p>"
            );

            sendHtml(
                    booking.getUser().getEmail(),
                    "📅 Rent Reminder — 5 Din Mein Due | " + pgName,
                    body
            );
            log.info("Advance rent reminder sent to: {} for booking #{}", booking.getUser().getEmail(), booking.getId());

        } catch (Exception e) {
            log.error("Advance rent reminder FAILED for booking #{}: {}", booking.getId(), e.getMessage());
            throw new RuntimeException(e);
        }
    }
}