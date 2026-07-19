package com.pgmanagement.pg_managemnt_system.service;

import com.pgmanagement.pg_managemnt_system.dto.CreateAdminRequest;
import com.pgmanagement.pg_managemnt_system.dto.UserProfileResponse;
import com.pgmanagement.pg_managemnt_system.entities.User;

import java.util.List;

public interface SuperAdminService {

        String createAdmin(CreateAdminRequest request);
        String editAdmin(Long id, CreateAdminRequest request);
        String deleteAdmin(Long id);
        List<User> getAllAdmins();

        // ✅ User Management — naye methods
        List<UserProfileResponse> getAllUsers();
        UserProfileResponse getUserById(Long id);
        String blockUser(Long id);
        String unblockUser(Long id);
}