package com.pgmanagement.pg_managemnt_system.service.impl;

import com.pgmanagement.pg_managemnt_system.domain.MaintenancePriority;
import com.pgmanagement.pg_managemnt_system.domain.MaintenanceStatus;
import com.pgmanagement.pg_managemnt_system.dto.CreateMaintenanceRequest;
import com.pgmanagement.pg_managemnt_system.dto.UpdateMaintenanceRequest;
import com.pgmanagement.pg_managemnt_system.entities.MaintenanceRequest;
import com.pgmanagement.pg_managemnt_system.entities.Pg;
import com.pgmanagement.pg_managemnt_system.entities.User;
import com.pgmanagement.pg_managemnt_system.repository.MaintenanceRepository;
import com.pgmanagement.pg_managemnt_system.repository.PgRepository;
import com.pgmanagement.pg_managemnt_system.repository.UserRepository;
import com.pgmanagement.pg_managemnt_system.service.MaintenanceService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MaintenanceServiceImpl implements MaintenanceService {

    private static final Logger log = LogManager.getLogger(MaintenanceServiceImpl.class);

    private final MaintenanceRepository maintenanceRepository;
    private final UserRepository        userRepository;
    private final PgRepository          pgRepository;

    @Override
    public MaintenanceRequest createRequest(CreateMaintenanceRequest request) {
        log.info("Create maintenance request — userId: {}, pgId: {}", request.getUserId(), request.getPgId());

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found: " + request.getUserId()));

        Pg pg = pgRepository.findById(request.getPgId())
                .orElseThrow(() -> new RuntimeException("PG not found: " + request.getPgId()));

        MaintenancePriority priority;
        try {
            priority = request.getPriority() != null
                    ? MaintenancePriority.valueOf(request.getPriority().toUpperCase())
                    : MaintenancePriority.MEDIUM;
        } catch (IllegalArgumentException e) {
            priority = MaintenancePriority.MEDIUM;
        }

        MaintenanceRequest mr = MaintenanceRequest.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .location(request.getLocation())
                .status(MaintenanceStatus.OPEN)
                .priority(priority)
                .user(user)
                .pg(pg)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        maintenanceRepository.save(mr);
        log.info("Maintenance request created — id: {}", mr.getId());
        return mr;
    }

    @Override
    public List<MaintenanceRequest> getMyRequests(Long userId) {
        log.info("Fetching maintenance requests for userId: {}", userId);
        return maintenanceRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Override
    public List<MaintenanceRequest> getAdminRequests(String adminEmail) {
        log.info("Fetching maintenance requests for admin: {}", adminEmail);
        return maintenanceRepository.findByAdminEmailOrderByCreatedAtDesc(adminEmail);
    }

    @Override
    public List<MaintenanceRequest> getAdminRequestsByStatus(String adminEmail, String status) {
        try {
            MaintenanceStatus s = MaintenanceStatus.valueOf(status.toUpperCase());
            return maintenanceRepository.findByAdminEmailAndStatus(adminEmail, s);
        } catch (IllegalArgumentException e) {
            return getAdminRequests(adminEmail);
        }
    }

    @Override
    public List<MaintenanceRequest> getAllRequests() {
        log.info("Fetching all maintenance requests");
        return maintenanceRepository.findAllByOrderByCreatedAtDesc();
    }

    @Override
    public MaintenanceRequest updateRequest(Long id, UpdateMaintenanceRequest request) {
        log.info("Update maintenance request id: {}", id);

        MaintenanceRequest mr = maintenanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Maintenance request not found: " + id));

        if (request.getStatus() != null) {
            try {
                MaintenanceStatus newStatus = MaintenanceStatus.valueOf(request.getStatus().toUpperCase());
                mr.setStatus(newStatus);
                // Status FIXED ya CLOSED pe resolvedAt set karo
                if (newStatus == MaintenanceStatus.FIXED || newStatus == MaintenanceStatus.CLOSED) {
                    mr.setResolvedAt(LocalDateTime.now());
                }
            } catch (IllegalArgumentException e) {
                log.warn("Invalid status: {}", request.getStatus());
            }
        }

        if (request.getAssignedTo() != null) {
            mr.setAssignedTo(request.getAssignedTo());
        }

        if (request.getAdminNote() != null) {
            mr.setAdminNote(request.getAdminNote());
        }

        if (request.getPriority() != null) {
            try {
                mr.setPriority(MaintenancePriority.valueOf(request.getPriority().toUpperCase()));
            } catch (IllegalArgumentException e) {
                log.warn("Invalid priority: {}", request.getPriority());
            }
        }

        mr.setUpdatedAt(LocalDateTime.now());
        maintenanceRepository.save(mr);
        log.info("Maintenance request updated — id: {}", mr.getId());
        return mr;
    }

    @Override
    public String deleteRequest(Long id) {
        log.warn("Deleting maintenance request id: {}", id);
        maintenanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Maintenance request not found: " + id));
        maintenanceRepository.deleteById(id);
        return "Maintenance request deleted successfully.";
    }

    @Override
    public MaintenanceRequest getById(Long id) {
        return maintenanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Maintenance request not found: " + id));
    }
}