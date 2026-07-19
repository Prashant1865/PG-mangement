package com.pgmanagement.pg_managemnt_system.dto;

import lombok.*;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AmenityRequest {
    // ✅ PG ID aur new amenities list
    private Long pgId;
    private List<String> amenities;
}