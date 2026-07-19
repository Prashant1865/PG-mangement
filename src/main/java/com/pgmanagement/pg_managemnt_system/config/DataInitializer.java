package com.pgmanagement.pg_managemnt_system.config;

import com.pgmanagement.pg_managemnt_system.domain.BedStatus;
import com.pgmanagement.pg_managemnt_system.domain.Status;
import com.pgmanagement.pg_managemnt_system.domain.USER_ROLE;
import com.pgmanagement.pg_managemnt_system.entities.Room;
import com.pgmanagement.pg_managemnt_system.entities.User;
import com.pgmanagement.pg_managemnt_system.repository.BedRepository;
import com.pgmanagement.pg_managemnt_system.repository.RoomRepository;
import com.pgmanagement.pg_managemnt_system.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final RoomRepository roomRepository;
    private final BedRepository bedRepository;

    // 👑 Default SuperAdmin avatar — dummy profile photo (Base64 purple avatar)
    private static final String DEFAULT_SUPER_ADMIN_PHOTO =
            "https://api.dicebear.com/7.x/initials/svg?seed=SuperAdmin&backgroundColor=7C3AED&textColor=ffffff&fontSize=40&chars=1";

    @Override
    public void run(String... args) {

        // ✅ SuperAdmin create karo
        long superAdminCount = userRepository.countByRole(USER_ROLE.ROLE_SUPER_ADMIN);
        if (superAdminCount < 3) {
            if (!userRepository.existsByEmail("superadmin@gmail.com")) {
                User superAdmin = User.builder()
                        .name("Super Admin")
                        .email("superadmin@gmail.com")
                        .phone("9971223356")
                        .password(passwordEncoder.encode("123456"))
                        .role(USER_ROLE.ROLE_SUPER_ADMIN)
                        .status(Status.ACTIVE)
                        .createdDate(LocalDateTime.now())
                        .profilePhoto(DEFAULT_SUPER_ADMIN_PHOTO)
                        .build();
                userRepository.save(superAdmin);
                System.out.println("✅ Super Admin Created Successfully");
            }
        } else {
            System.out.println("ℹ️ Maximum 3 Super Admins allowed");
        }

        // ✅ PERMANENT FIX — Har room ka availableBeds
        // actual AVAILABLE beds ke hisaab se sync karo
        List<Room> allRooms = roomRepository.findAll();
        for (Room room : allRooms) {
            long availableCount = bedRepository.findByRoomId(room.getId())
                    .stream()
                    .filter(bed -> bed.getStatus() == BedStatus.AVAILABLE)
                    .count();
            room.setAvailableBeds((int) availableCount);
            roomRepository.save(room);
        }
        System.out.println("✅ Room availableBeds synced successfully.");
    }
}