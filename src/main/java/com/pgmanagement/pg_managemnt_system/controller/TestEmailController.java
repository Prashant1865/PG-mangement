package com.pgmanagement.pg_managemnt_system.controller;

import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/test")
@RequiredArgsConstructor
public class TestEmailController {

    private static final Logger log = LogManager.getLogger(TestEmailController.class);
    private final JavaMailSender mailSender;

    @GetMapping("/email")
    public String testEmail(@RequestParam String to) {
        try {
            log.info("Testing email to: {}", to);
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom("habitapvtltd@gmail.com");
            msg.setTo(to);
            msg.setSubject("Test Email - PG Management");
            msg.setText("Yeh ek test email hai. Agar yeh aa gayi toh email working hai!");
            mailSender.send(msg);
            log.info("Test email sent successfully to: {}", to);
            return "Email sent successfully to: " + to;
        } catch (Exception e) {
            log.error("Email failed: {}", e.getMessage(), e);
            return "Email FAILED: " + e.getMessage();
        }
    }
}