package com.pgmanagement.pg_managemnt_system.dto;

import lombok.*;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreatePgRequest {

    private String name;
    private String address;
    private String city;
    private Double price;
    private String description;
    private Long categoryId;

    // ✅ Amenities list — admin apni PG ke liye add kar sakta hai
    private List<String> amenities;
}