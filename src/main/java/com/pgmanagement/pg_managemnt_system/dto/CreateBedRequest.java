package com.pgmanagement.pg_managemnt_system.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateBedRequest {

    private String bedNumber;
    private Long roomId;

}