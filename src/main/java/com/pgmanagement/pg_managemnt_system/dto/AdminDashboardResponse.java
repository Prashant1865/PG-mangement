package com.pgmanagement.pg_managemnt_system.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AdminDashboardResponse {

    private long totalUsers;
    private long totalPgs;
    private long totalBookings;
    private long totalReviews;

}