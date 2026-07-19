package com.pgmanagement.pg_managemnt_system.service;

import com.pgmanagement.pg_managemnt_system.dto.CreateMaintenanceRequest;
import com.pgmanagement.pg_managemnt_system.dto.UpdateMaintenanceRequest;
import com.pgmanagement.pg_managemnt_system.entities.MaintenanceRequest;

import java.util.List;

public interface MaintenanceService {

    // Tenant — naya request raise karo
    MaintenanceRequest createRequest(CreateMaintenanceRequest request);

    // Tenant — apni saari requests dekho
    List<MaintenanceRequest> getMyRequests(Long userId);

    // Admin — apne PGs ki saari requests
    List<MaintenanceRequest> getAdminRequests(String adminEmail);

    // Admin — status se filter
    List<MaintenanceRequest> getAdminRequestsByStatus(String adminEmail, String status);

    // SuperAdmin — saari requests
    List<MaintenanceRequest> getAllRequests();

    // Admin — status update, assign karo, note daalo
    MaintenanceRequest updateRequest(Long id, UpdateMaintenanceRequest request);

    // Admin/SuperAdmin — delete
    String deleteRequest(Long id);

    // Single request by id
    MaintenanceRequest getById(Long id);
}