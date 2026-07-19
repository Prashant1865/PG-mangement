package com.pgmanagement.pg_managemnt_system.service.impl;

import com.pgmanagement.pg_managemnt_system.dto.CreateReviewRequest;
import com.pgmanagement.pg_managemnt_system.entities.*;
import com.pgmanagement.pg_managemnt_system.repository.*;
import com.pgmanagement.pg_managemnt_system.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private static final Logger log = LogManager.getLogger(ReviewServiceImpl.class);

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final PgRepository pgRepository;
    private final BookingRepository bookingRepository;

    @Override
    @CacheEvict(value = "reviews", key = "#request.pgId")
    public String createReview(CreateReviewRequest request) {
        log.info("Create review — userId: {}, pgId: {}", request.getUserId(), request.getPgId());
        User user = userRepository.findById(request.getUserId()).orElseThrow(() -> new RuntimeException("User not found"));
        Pg pg = pgRepository.findById(request.getPgId()).orElseThrow(() -> new RuntimeException("PG not found"));
        boolean hasBooked = bookingRepository.existsByUserIdAndPgId(request.getUserId(), request.getPgId());
        if (!hasBooked) { log.warn("Review rejected — no booking for userId: {}, pgId: {}", request.getUserId(), request.getPgId()); throw new RuntimeException("You can only review a PG where you have a confirmed booking."); }
        Review review = Review.builder()
                .user(user)
                .pg(pg)
                .rating(request.getRating())
                .comment(request.getComment())
                .cleanlinessRating(request.getCleanlinessRating())
                .foodRating(request.getFoodRating())
                .wifiRating(request.getWifiRating())
                .securityRating(request.getSecurityRating())
                .createdAt(LocalDateTime.now())
                .build();
        reviewRepository.save(review);
        log.info("Review saved — id: {}", review.getId());
        return "Review Added Successfully";
    }

    @Override
    @Cacheable(value = "reviews", key = "#pgId")
    public List<Review> getPgReviews(Long pgId) {
        log.info("Fetching reviews for pgId: {}", pgId);
        return reviewRepository.findByPgId(pgId);
    }

    @Override
    @CacheEvict(value = "reviews", allEntries = true)
    public String deleteReview(Long reviewId) {
        log.warn("Deleting review id: {}", reviewId);
        reviewRepository.deleteById(reviewId);
        log.warn("Review deleted id: {}", reviewId);
        return "Review Deleted Successfully";
    }
}