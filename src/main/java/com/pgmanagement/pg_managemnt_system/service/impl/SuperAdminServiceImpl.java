package com.pgmanagement.pg_managemnt_system.service.impl;

import com.pgmanagement.pg_managemnt_system.domain.Status;
import com.pgmanagement.pg_managemnt_system.domain.USER_ROLE;
import com.pgmanagement.pg_managemnt_system.dto.CreateAdminRequest;
import com.pgmanagement.pg_managemnt_system.dto.UserProfileResponse;
import com.pgmanagement.pg_managemnt_system.entities.User;
import com.pgmanagement.pg_managemnt_system.repository.UserRepository;
import com.pgmanagement.pg_managemnt_system.service.SuperAdminService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SuperAdminServiceImpl implements SuperAdminService {

    private static final Logger log = LogManager.getLogger(SuperAdminServiceImpl.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public String createAdmin(CreateAdminRequest request) {
        log.info("Create admin — email: {}", request.getEmail());
        if (userRepository.findByEmail(request.getEmail()).isPresent()) throw new RuntimeException("Email already registered!");
        USER_ROLE requestedRole;
        try { requestedRole = USER_ROLE.valueOf(request.getRole()); } catch (Exception e) { requestedRole = USER_ROLE.ROLE_ADMIN; }
        if (requestedRole == USER_ROLE.ROLE_SUPER_ADMIN && userRepository.countByRole(USER_ROLE.ROLE_SUPER_ADMIN) >= 3)
            throw new RuntimeException("Limit reached: Maximum 3 SuperAdmins allowed!");
        User admin = User.builder().name(request.getName()).email(request.getEmail())
                .phone(request.getPhone() != null ? request.getPhone() : "0000000000")
                .password(passwordEncoder.encode(request.getPassword())).role(requestedRole).status(Status.ACTIVE).build();
        userRepository.save(admin);
        log.info("Admin created — email: {}, role: {}", admin.getEmail(), admin.getRole());
        return requestedRole + " Created Successfully";
    }

    @Override
    public String editAdmin(Long id, CreateAdminRequest request) {
        log.info("Edit admin id: {}", id);
        User admin = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        admin.setName(request.getName()); admin.setEmail(request.getEmail());
        userRepository.save(admin);
        log.info("Admin updated id: {}", id);
        return "User Updated Successfully";
    }

    @Override
    public String deleteAdmin(Long id) {
        log.warn("Delete admin id: {}", id);
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        if (user.getRole() == USER_ROLE.ROLE_SUPER_ADMIN && userRepository.countByRole(USER_ROLE.ROLE_SUPER_ADMIN) <= 1)
            throw new RuntimeException("Cannot delete the last SuperAdmin!");
        userRepository.deleteById(id);
        log.warn("Admin deleted id: {}", id);
        return "User Deleted Successfully";
    }

    @Override
    public List<User> getAllAdmins() {
        List<User> admins = new ArrayList<>();
        admins.addAll(userRepository.findByRole(USER_ROLE.ROLE_ADMIN));
        admins.addAll(userRepository.findByRole(USER_ROLE.ROLE_SUPER_ADMIN));
        log.info("getAllAdmins — count: {}", admins.size());
        return admins;
    }

    @Override
    public List<UserProfileResponse> getAllUsers() {
        List<UserProfileResponse> users = userRepository.findByRole(USER_ROLE.ROLE_USER).stream().map(UserProfileResponse::from).collect(Collectors.toList());
        log.info("getAllUsers — count: {}", users.size());
        return users;
    }

    @Override
    public UserProfileResponse getUserById(Long id) {
        log.info("Get user id: {}", id);
        return UserProfileResponse.from(userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found with ID: " + id)));
    }

    @Override
    public String blockUser(Long id) {
        log.warn("Block user id: {}", id);
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found with ID: " + id));
        if (user.getRole() != USER_ROLE.ROLE_USER) throw new RuntimeException("Only regular users can be blocked.");
        if (user.getStatus() == Status.INACTIVE) throw new RuntimeException("User is already blocked.");
        user.setStatus(Status.INACTIVE); userRepository.save(user);
        log.warn("User blocked id: {}", id);
        return "User blocked successfully.";
    }

    @Override
    public String unblockUser(Long id) {
        log.info("Unblock user id: {}", id);
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found with ID: " + id));
        if (user.getRole() != USER_ROLE.ROLE_USER) throw new RuntimeException("Only regular users can be unblocked.");
        if (user.getStatus() == Status.ACTIVE) throw new RuntimeException("User is already active.");
        user.setStatus(Status.ACTIVE); userRepository.save(user);
        log.info("User unblocked id: {}", id);
        return "User unblocked successfully.";
    }
}