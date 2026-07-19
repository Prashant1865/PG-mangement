package com.pgmanagement.pg_managemnt_system.dto;

import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateBookingRequest {

    private Long userId;

    private Long bedId;

    private LocalDate checkInDate;

    private LocalDate checkOutDate;

}