package com.pgmanagement.pg_managemnt_system.controller;

import com.pgmanagement.pg_managemnt_system.dto.CreateComplaintRequest;
import com.pgmanagement.pg_managemnt_system.dto.ReplyComplaintRequest;
import com.pgmanagement.pg_managemnt_system.entities.Complaint;
import com.pgmanagement.pg_managemnt_system.service.ComplaintService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/complaint")
@RequiredArgsConstructor
public class ComplaintController {

    private static final Logger log = LogManager.getLogger(ComplaintController.class);
    private final ComplaintService complaintService;

    // Original endpoint
    @PostMapping("/create")
    public String createComplaint(@RequestBody CreateComplaintRequest request) {
        normalizeRequest(request);
        return complaintService.createComplaint(request);
    }

    // Frontend /complaint/raise call karta hai
    @PostMapping("/raise")
    public String raiseComplaint(@RequestBody CreateComplaintRequest request) {
        normalizeRequest(request);
        return complaintService.createComplaint(request);
    }

    // User ke complaints — /complaint/user/{id}
    @GetMapping("/user/{userId}")
    public List<Complaint> getUserComplaints(@PathVariable Long userId) {
        return complaintService.getUserComplaints(userId);
    }

    // Frontend /complaint/my/{id} call karta hai
    @GetMapping("/my/{userId}")
    public List<Complaint> getMyComplaints(@PathVariable Long userId) {
        return complaintService.getUserComplaints(userId);
    }

    @GetMapping("/admin")
    public List<Complaint> getAdminComplaints(@AuthenticationPrincipal UserDetails userDetails) {
        return complaintService.getAdminComplaints(userDetails.getUsername());
    }

    @GetMapping("/all")
    public List<Complaint> getAllComplaints() {
        return complaintService.getAllComplaints();
    }

    @PutMapping("/reply/{id}")
    public String replyToComplaint(@PathVariable Long id,
                                   @RequestBody ReplyComplaintRequest request) {
        return complaintService.replyToComplaint(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteComplaint(@PathVariable Long id) {
        return complaintService.deleteComplaint(id);
    }

    // Helper — tenantId → userId, title → subject normalize karo
    private void normalizeRequest(CreateComplaintRequest req) {
        // tenantId ko userId mein map karo
        if (req.getTenantId() != null && req.getUserId() == null) {
            req.setUserId(req.getTenantId());
        }
        // title ko subject mein bhi set karo agar subject null ho
        if (req.getTitle() != null && req.getSubject() == null) {
            req.setSubject(req.getTitle());
        }
        // subject ko title mein set karo agar title null ho
        if (req.getSubject() != null && req.getTitle() == null) {
            req.setTitle(req.getSubject());
        }
    }
}