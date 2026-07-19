package com.pgmanagement.pg_managemnt_system.service;

import com.pgmanagement.pg_managemnt_system.dto.CreateComplaintRequest;
import com.pgmanagement.pg_managemnt_system.dto.ReplyComplaintRequest;
import com.pgmanagement.pg_managemnt_system.entities.Complaint;

import java.util.List;

public interface ComplaintService {

    String createComplaint(CreateComplaintRequest request);

    List<Complaint> getUserComplaints(Long userId);

    List<Complaint> getAdminComplaints(String adminEmail);

    List<Complaint> getAllComplaints();

    String replyToComplaint(Long complaintId, ReplyComplaintRequest request);

    String deleteComplaint(Long complaintId);
}