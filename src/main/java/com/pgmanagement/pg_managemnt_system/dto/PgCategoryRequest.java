package com.pgmanagement.pg_managemnt_system.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PgCategoryRequest {

    private String name;
    private String description;
}