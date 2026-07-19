package com.pgmanagement.pg_managemnt_system.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateReviewRequest {

    private Long userId;
    private Long pgId;

    // Overall rating (required, 1–5)
    private int rating;

    // Category breakdown (optional, 1–5 each)
    private Integer cleanlinessRating;
    private Integer foodRating;
    private Integer wifiRating;
    private Integer securityRating;

    private String comment;

}