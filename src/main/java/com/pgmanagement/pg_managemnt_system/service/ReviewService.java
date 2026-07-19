package com.pgmanagement.pg_managemnt_system.service;

import com.pgmanagement.pg_managemnt_system.dto.CreateReviewRequest;
import com.pgmanagement.pg_managemnt_system.entities.Review;

import java.util.List;

public interface ReviewService {

    String createReview(CreateReviewRequest request);

    List<Review> getPgReviews(Long pgId);

    String deleteReview(Long reviewId);

}