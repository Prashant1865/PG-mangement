package com.pgmanagement.pg_managemnt_system.service.impl;

import com.pgmanagement.pg_managemnt_system.domain.ComplaintStatus;
import com.pgmanagement.pg_managemnt_system.dto.CreateComplaintRequest;
import com.pgmanagement.pg_managemnt_system.dto.ReplyComplaintRequest;
import com.pgmanagement.pg_managemnt_system.entities.Complaint;
import com.pgmanagement.pg_managemnt_system.entities.Pg;
import com.pgmanagement.pg_managemnt_system.entities.User;
import com.pgmanagement.pg_managemnt_system.repository.ComplaintRepository;
import com.pgmanagement.pg_managemnt_system.repository.PgRepository;
import com.pgmanagement.pg_managemnt_system.repository.UserRepository;
import com.pgmanagement.pg_managemnt_system.service.ComplaintService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ComplaintServiceImpl implements ComplaintService {

    private static final Logger log = LogManager.getLogger(ComplaintServiceImpl.class);

    private final ComplaintRepository complaintRepository;
    private final UserRepository userRepository;
    private final PgRepository pgRepository;

    @Override
    public String createComplaint(CreateComplaintRequest request) {
        // userId resolve karo — tenantId bhi support karo
        Long resolvedUserId = request.getUserId() != null ? request.getUserId() : request.getTenantId();
        log.info("Creating complaint — userId: {}, pgId: {}", resolvedUserId, request.getPgId());

        User user = userRepository.findById(resolvedUserId)
                .orElseThrow(() -> new RuntimeException("User not found: " + resolvedUserId));

        Pg pg = pgRepository.findById(request.getPgId())
                .orElseThrow(() -> new RuntimeException("PG not found: " + request.getPgId()));

        // title aur subject dono handle karo
        String title   = request.getTitle()   != null ? request.getTitle()   : request.getSubject();
        String subject = request.getSubject() != null ? request.getSubject() : request.getTitle();

        Complaint complaint = Complaint.builder()
                .title(title)
                .subject(subject)
                .description(request.getDescription())
                .status(ComplaintStatus.OPEN)
                .user(user)
                .pg(pg)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        complaintRepository.save(complaint);
        log.info("Complaint created — id: {}", complaint.getId());
        return "Complaint submitted successfully! ID: " + complaint.getId();
    }

    @Override
    public List<Complaint> getUserComplaints(Long userId) {
        log.info("Fetching complaints for userId: {}", userId);
        return complaintRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Override
    public List<Complaint> getAdminComplaints(String adminEmail) {
        log.info("Fetching complaints for admin: {}", adminEmail);
        return complaintRepository.findByAdminEmailOrderByCreatedAtDesc(adminEmail);
    }

    @Override
    public List<Complaint> getAllComplaints() {
        log.info("Fetching all complaints");
        return complaintRepository.findAllByOrderByCreatedAtDesc();
    }

    @Override
    public String replyToComplaint(Long complaintId, ReplyComplaintRequest request) {
        log.info("Replying to complaint id: {}", complaintId);

        Complaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new RuntimeException("Complaint not found"));

        complaint.setAdminReply(request.getAdminReply());
        complaint.setUpdatedAt(LocalDateTime.now());

        if (request.getStatus() != null) {
            try {
                complaint.setStatus(ComplaintStatus.valueOf(request.getStatus()));
            } catch (IllegalArgumentException e) {
                complaint.setStatus(ComplaintStatus.IN_PROGRESS);
            }
        } else {
            complaint.setStatus(ComplaintStatus.IN_PROGRESS);
        }

        complaintRepository.save(complaint);
        log.info("Complaint replied — id: {}", complaintId);
        return "Reply sent successfully!";
    }

    @Override
    public String deleteComplaint(Long complaintId) {
        log.warn("Deleting complaint id: {}", complaintId);
        complaintRepository.deleteById(complaintId);
        return "Complaint deleted successfully!";
    }
}