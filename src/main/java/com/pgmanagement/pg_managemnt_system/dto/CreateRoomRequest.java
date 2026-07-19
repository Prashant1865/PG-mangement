package com.pgmanagement.pg_managemnt_system.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateRoomRequest {

    private String roomNumber;
    private int capacity;
    private int availableBeds;
    private double price;
    private Long pgId;

}