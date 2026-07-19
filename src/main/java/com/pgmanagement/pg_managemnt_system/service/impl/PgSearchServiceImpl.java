package com.pgmanagement.pg_managemnt_system.service.impl;

import com.pgmanagement.pg_managemnt_system.entities.Pg;
import com.pgmanagement.pg_managemnt_system.repository.PgRepository;
import com.pgmanagement.pg_managemnt_system.repository.ReviewRepository;
import com.pgmanagement.pg_managemnt_system.service.PgSearchService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PgSearchServiceImpl implements PgSearchService {

    private static final Logger log = LogManager.getLogger(PgSearchServiceImpl.class);

    private final PgRepository    pgRepository;
    private final ReviewRepository reviewRepository;

    // ─── Existing ────────────────────────────────────────────────────────────

    @Override
    @Cacheable(value = "search-city", key = "#city.toLowerCase()")
    public List<Pg> searchByCity(String city) {
        return pgRepository.findByCityContainingIgnoreCase(city);
    }

    @Override
    @Cacheable(value = "search-price", key = "#price")
    public List<Pg> searchByPrice(Double price) {
        return pgRepository.findByPriceLessThanEqual(price);
    }

    @Override
    @Cacheable(value = "search-category", key = "#categoryId")
    public List<Pg> searchByCategory(Long categoryId) {
        return pgRepository.findByCategoryId(categoryId);
    }

    @Override
    @Cacheable(value = "search-city-price", key = "#city.toLowerCase() + '-' + #price")
    public List<Pg> searchByCityAndPrice(String city, Double price) {
        return pgRepository.findByCityContainingIgnoreCaseAndPriceLessThanEqual(city, price);
    }

    // ─── NEW: Advanced Filter ─────────────────────────────────────────────────

    @Override
    public List<Pg> advancedFilter(String city,
                                   Double minPrice, Double maxPrice,
                                   Long categoryId,
                                   String amenities,
                                   Double minRating,
                                   String sortBy) {

        log.info("Advanced filter — city={}, price={}-{}, cat={}, amenities={}, minRating={}, sort={}",
                city, minPrice, maxPrice, categoryId, amenities, minRating, sortBy);

        // Amenities string ko max 3 parts mein split karo (query mein 3 params hain)
        String[] parts   = (amenities != null && !amenities.isBlank())
                ? amenities.split(",", 3)
                : new String[0];
        String amenity1  = parts.length > 0 ? parts[0].trim() : null;
        String amenity2  = parts.length > 1 ? parts[1].trim() : null;
        String amenity3  = parts.length > 2 ? parts[2].trim() : null;

        // Blank strings ko null kar do — JPQL mein :param IS NULL check ke liye
        if (amenity1 != null && amenity1.isBlank()) amenity1 = null;
        if (amenity2 != null && amenity2.isBlank()) amenity2 = null;
        if (amenity3 != null && amenity3.isBlank()) amenity3 = null;
        if (city     != null && city.isBlank())     city     = null;

        List<Pg> results;

        // Rating filter hai toh alag query use karo
        if (minRating != null && minRating > 0) {
            // Rating query se PG + avgRating dono aata hai
            List<Object[]> ratedResults = pgRepository.findPgsWithMinRating(minRating);
            results = ratedResults.stream()
                    .map(row -> (Pg) row[0])
                    .collect(Collectors.toList());

            // Baaki filters in-memory apply karo
            final String finalCity     = city;
            final Double finalMinPrice = minPrice;
            final Double finalMaxPrice = maxPrice;
            final Long   finalCatId    = categoryId;
            final String finalAmenity1 = amenity1;
            final String finalAmenity2 = amenity2;
            final String finalAmenity3 = amenity3;

            results = results.stream()
                    .filter(p -> finalCity == null || (p.getCity() != null &&
                            p.getCity().toLowerCase().contains(finalCity.toLowerCase())))
                    .filter(p -> finalMinPrice == null || (p.getPrice() != null && p.getPrice() >= finalMinPrice))
                    .filter(p -> finalMaxPrice == null || (p.getPrice() != null && p.getPrice() <= finalMaxPrice))
                    .filter(p -> finalCatId == null || (p.getCategory() != null && p.getCategory().getId().equals(finalCatId)))
                    .filter(p -> finalAmenity1 == null || matchesAmenity(p, finalAmenity1))
                    .filter(p -> finalAmenity2 == null || matchesAmenity(p, finalAmenity2))
                    .filter(p -> finalAmenity3 == null || matchesAmenity(p, finalAmenity3))
                    .collect(Collectors.toList());

        } else {
            // DB-level filter query
            results = pgRepository.findByAdvancedFilters(
                    city, minPrice, maxPrice, categoryId,
                    amenity1, amenity2, amenity3
            );
        }

        // Sorting
        if (sortBy != null) {
            switch (sortBy) {
                case "price-low"  -> results.sort(Comparator.comparingDouble(p -> p.getPrice() != null ? p.getPrice() : 0));
                case "price-high" -> results.sort(Comparator.comparingDouble((Pg p) -> p.getPrice() != null ? p.getPrice() : 0).reversed());
                case "name-az"    -> results.sort(Comparator.comparing(p -> p.getName() != null ? p.getName() : ""));
                case "name-za"    -> results.sort(Comparator.comparing((Pg p) -> p.getName() != null ? p.getName() : "").reversed());
                case "rating"     -> results = sortByRating(results);
                // "default" — koi sort nahi
            }
        }

        log.info("Advanced filter result count: {}", results.size());
        return results;
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    /**
     * Amenity match check — amenitiesRaw aur description dono mein check karta hai
     */
    private boolean matchesAmenity(Pg pg, String amenity) {
        if (amenity == null) return true;
        String lowerAmenity = amenity.toLowerCase();
        String amenitiesRaw = pg.getAmenitiesRaw() != null ? pg.getAmenitiesRaw().toLowerCase() : "";
        String description  = pg.getDescription()  != null ? pg.getDescription().toLowerCase()  : "";
        return amenitiesRaw.contains(lowerAmenity) || description.contains(lowerAmenity);
    }

    /**
     * Rating ke hisaab se sort karo — review table se average calculate karke
     */
    private List<Pg> sortByRating(List<Pg> pgs) {
        // Saare reviews ek baar mein fetch karo — N+1 problem avoid
        Map<Long, Double> avgRatings = reviewRepository.findAll().stream()
                .filter(r -> r.getPg() != null)
                .collect(Collectors.groupingBy(
                        r -> r.getPg().getId(),
                        Collectors.averagingInt(r -> r.getRating())
                ));

        return pgs.stream()
                .sorted(Comparator.comparingDouble(
                        (Pg p) -> avgRatings.getOrDefault(p.getId(), 0.0)
                ).reversed())
                .collect(Collectors.toList());
    }
}