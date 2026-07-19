package com.pgmanagement.pg_managemnt_system.service.impl;

import com.pgmanagement.pg_managemnt_system.dto.AdminDashboardResponse;
import com.pgmanagement.pg_managemnt_system.repository.*;
import com.pgmanagement.pg_managemnt_system.service.AdminDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AdminDashboardServiceImpl implements AdminDashboardService {

    private final UserRepository userRepository;
    private final PgRepository pgRepository;
    private final BookingRepository bookingRepository;
    private final ReviewRepository reviewRepository;

    @Override
    public AdminDashboardResponse getDashboardData() {

        long users = userRepository.count();
        long pgs = pgRepository.count();
        long bookings = bookingRepository.count();
        long reviews = reviewRepository.count();

        return AdminDashboardResponse.builder()
                .totalUsers(users)
                .totalPgs(pgs)
                .totalBookings(bookings)
                .totalReviews(reviews)
                .build();
    }
}