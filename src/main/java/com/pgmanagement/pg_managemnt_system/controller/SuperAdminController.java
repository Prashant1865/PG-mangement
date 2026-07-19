package com.pgmanagement.pg_managemnt_system.controller;

import com.pgmanagement.pg_managemnt_system.dto.CreateAdminRequest;
import com.pgmanagement.pg_managemnt_system.dto.UserProfileResponse;
import com.pgmanagement.pg_managemnt_system.entities.User;
import com.pgmanagement.pg_managemnt_system.service.SuperAdminService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/superadmin")
@RequiredArgsConstructor
public class SuperAdminController {

    private static final Logger log = LogManager.getLogger(SuperAdminController.class);
    private final SuperAdminService superAdminService;

    // POST /api/superadmin/create
    @PostMapping("/create")
    public String createAdmin(@RequestBody CreateAdminRequest request) {
        log.info("Create admin — email: {}, role: {}", request.getEmail(), request.getRole());
        String result = superAdminService.createAdmin(request);
        log.info("Admin created: {}", request.getEmail());
        return result;
    }

    // GET /api/superadmin/list
    @GetMapping("/list")
    public List<User> getAllAdmins() {
        log.info("Fetching all admins");
        List<User> admins = superAdminService.getAllAdmins();
        log.info("Found {} admins", admins.size());
        return admins;
    }

    // DELETE /api/superadmin/delete/{id}
    @DeleteMapping("/delete/{id}")
    public String deleteAdmin(@PathVariable Long id) {
        log.warn("Delete admin id: {}", id);
        String result = superAdminService.deleteAdmin(id);
        log.warn("Admin deleted id: {}", id);
        return result;
    }

    // PUT /api/superadmin/edit/{id}
    @PutMapping("/edit/{id}")
    public String editAdmin(@PathVariable Long id, @RequestBody CreateAdminRequest request) {
        log.info("Edit admin id: {}", id);
        String result = superAdminService.editAdmin(id, request);
        log.info("Admin updated id: {}", id);
        return result;
    }

    // GET /api/superadmin/users
    @GetMapping("/users")
    public List<UserProfileResponse> getAllUsers() {
        log.info("Fetching all users");
        List<UserProfileResponse> users = superAdminService.getAllUsers();
        log.info("Found {} users", users.size());
        return users;
    }

    // GET /api/superadmin/users/{id}
    @GetMapping("/users/{id}")
    public UserProfileResponse getUserById(@PathVariable Long id) {
        log.info("Get user id: {}", id);
        return superAdminService.getUserById(id);
    }

    // PUT /api/superadmin/users/{id}/block
    @PutMapping("/users/{id}/block")
    public String blockUser(@PathVariable Long id) {
        log.warn("Block user id: {}", id);
        String result = superAdminService.blockUser(id);
        log.warn("User blocked id: {}", id);
        return result;
    }

    // PUT /api/superadmin/users/{id}/unblock
    @PutMapping("/users/{id}/unblock")
    public String unblockUser(@PathVariable Long id) {
        log.info("Unblock user id: {}", id);
        String result = superAdminService.unblockUser(id);
        log.info("User unblocked id: {}", id);
        return result;
    }
}