package com.pgmanagement.pg_managemnt_system.controller;

import com.pgmanagement.pg_managemnt_system.dto.CreateReviewRequest;
import com.pgmanagement.pg_managemnt_system.entities.Review;
import com.pgmanagement.pg_managemnt_system.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/review")
@RequiredArgsConstructor
public class ReviewController {

    private static final Logger log = LogManager.getLogger(ReviewController.class);
    private final ReviewService reviewService;

    @PostMapping("/create")
    public String createReview(@RequestBody CreateReviewRequest request) {
        log.info("Create review — userId: {}, pgId: {}, rating: {}", request.getUserId(), request.getPgId(), request.getRating());
        return reviewService.createReview(request);
    }

    @GetMapping("/pg/{pgId}")
    public List<Review> getPgReviews(@PathVariable Long pgId) {
        log.info("Fetching reviews for pgId: {}", pgId);
        return reviewService.getPgReviews(pgId);
    }

    @DeleteMapping("/{id}")
    public String deleteReview(@PathVariable Long id) {
        log.warn("Delete review id: {}", id);
        return reviewService.deleteReview(id);
    }
}