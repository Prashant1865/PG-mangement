package com.pgmanagement.pg_managemnt_system.service.impl;

import com.pgmanagement.pg_managemnt_system.dto.CreatePgRequest;
import com.pgmanagement.pg_managemnt_system.entities.*;
import com.pgmanagement.pg_managemnt_system.repository.*;
import com.pgmanagement.pg_managemnt_system.service.PgService;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PgServiceImpl implements PgService {

    private static final Logger log = LogManager.getLogger(PgServiceImpl.class);

    private final PgRepository pgRepository;
    private final PgCategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final RoomRepository roomRepository;
    private final BedRepository bedRepository;
    private final ReviewRepository reviewRepository;

    @Override
    @Caching(evict = {
            @CacheEvict(value = "pgs",               allEntries = true),
            @CacheEvict(value = "my-pgs",            allEntries = true),
            @CacheEvict(value = "dashboard-stats",   allEntries = true),
            @CacheEvict(value = "dashboard-charts",  allEntries = true),
            @CacheEvict(value = "search-city",       allEntries = true),
            @CacheEvict(value = "search-price",      allEntries = true),
            @CacheEvict(value = "search-category",   allEntries = true),
            @CacheEvict(value = "search-city-price", allEntries = true),
    })
    public String createPg(CreatePgRequest request, String adminEmail) {
        PgCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        Pg pg = Pg.builder()
                .name(request.getName())
                .address(request.getAddress())
                .city(request.getCity())
                .price(request.getPrice())
                .description(request.getDescription())
                .category(category)
                .admin(admin)
                .createdAt(LocalDateTime.now())
                .build();

        // ✅ Amenities set karo
        if (request.getAmenities() != null && !request.getAmenities().isEmpty()) {
            pg.setAmenities(request.getAmenities());
        }

        pgRepository.save(pg);
        return "PG Created Successfully";
    }

    @Override
    @Cacheable(value = "pgs")
    public List<Pg> getAllPg() {
        return pgRepository.findAll();
    }

    @Override
    public List<Pg> getMyPgs(String adminEmail) {
        return pgRepository.findByAdminEmail(adminEmail);
    }

    @Override
    @Cacheable(value = "pg-detail", key = "#id")
    public Pg getPgById(Long id) {
        return pgRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("PG not found"));
    }

    @Override
    @Caching(evict = {
            @CacheEvict(value = "pg-detail",         key = "#id"),
            @CacheEvict(value = "pgs",               allEntries = true),
            @CacheEvict(value = "my-pgs",            allEntries = true),
            @CacheEvict(value = "search-city",       allEntries = true),
            @CacheEvict(value = "search-price",      allEntries = true),
            @CacheEvict(value = "search-category",   allEntries = true),
            @CacheEvict(value = "search-city-price", allEntries = true),
    })
    public String updatePg(Long id, CreatePgRequest request) {
        Pg pg = pgRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("PG not found"));

        PgCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        pg.setName(request.getName());
        pg.setAddress(request.getAddress());
        pg.setCity(request.getCity());
        pg.setPrice(request.getPrice());
        pg.setDescription(request.getDescription());
        pg.setCategory(category);

        // ✅ Amenities update karo
        if (request.getAmenities() != null) {
            pg.setAmenities(request.getAmenities());
        }

        pgRepository.save(pg);
        return "PG Updated Successfully";
    }

    @Override
    @Caching(evict = {
            @CacheEvict(value = "pg-detail",         key = "#id"),
            @CacheEvict(value = "pgs",               allEntries = true),
            @CacheEvict(value = "my-pgs",            allEntries = true),
            @CacheEvict(value = "rooms",             allEntries = true),
            @CacheEvict(value = "reviews",           allEntries = true),
            @CacheEvict(value = "dashboard-stats",   allEntries = true),
            @CacheEvict(value = "dashboard-charts",  allEntries = true),
            @CacheEvict(value = "search-city",       allEntries = true),
            @CacheEvict(value = "search-price",      allEntries = true),
            @CacheEvict(value = "search-category",   allEntries = true),
            @CacheEvict(value = "search-city-price", allEntries = true),
    })
    public String deletePg(Long id) {
        reviewRepository.deleteAll(reviewRepository.findByPgId(id));

        List<Room> rooms = roomRepository.findByPgId(id);
        for (Room room : rooms) {
            bedRepository.deleteAll(bedRepository.findByRoomId(room.getId()));
        }

        roomRepository.deleteAll(rooms);
        pgRepository.deleteById(id);
        return "PG Deleted Successfully";
    }

    // ✅ Amenities update — separate endpoint ke liye
    @Caching(evict = {
            @CacheEvict(value = "pg-detail", key = "#pgId"),
            @CacheEvict(value = "pgs",       allEntries = true),
            @CacheEvict(value = "my-pgs",    allEntries = true),
    })
    public String updateAmenities(Long pgId, List<String> amenities, String adminEmail) {
        Pg pg = pgRepository.findById(pgId)
                .orElseThrow(() -> new RuntimeException("PG not found"));

        // Security: Sirf us PG ka admin hi amenities update kar sakta hai
        if (!pg.getAdmin().getEmail().equals(adminEmail)) {
            throw new RuntimeException("You are not authorized to update this PG");
        }

        pg.setAmenities(amenities);
        pgRepository.save(pg);
        return "Amenities updated successfully";
    }

    // ════════════════════════════════════════════════
    // ✅ IMAGE UPLOAD — Base64 images DB mein store
    // ════════════════════════════════════════════════

    @Override
    @Caching(evict = {
            @CacheEvict(value = "pg-detail", key = "#pgId"),
            @CacheEvict(value = "pgs",       allEntries = true),
            @CacheEvict(value = "my-pgs",    allEntries = true),
    })
    public String uploadImages(Long pgId, List<String> base64Images, String adminEmail) {
        Pg pg = pgRepository.findById(pgId)
                .orElseThrow(() -> new RuntimeException("PG not found"));

        // ✅ Security: Sirf us PG ka admin hi images upload kar sakta hai
        if (!pg.getAdmin().getEmail().equals(adminEmail)) {
            throw new RuntimeException("You are not authorized to upload images for this PG");
        }

        if (base64Images == null || base64Images.isEmpty()) {
            throw new RuntimeException("No images provided");
        }

        // ✅ Max 10 images per PG
        List<String> existing = pg.getImages();
        if (existing == null) existing = new java.util.ArrayList<>();

        int totalAfter = existing.size() + base64Images.size();
        if (totalAfter > 10) {
            throw new RuntimeException("Maximum 10 images allowed per PG. Current: " + existing.size() + ", Trying to add: " + base64Images.size());
        }

        // ✅ Validate each image is base64 data URL
        for (String img : base64Images) {
            if (img == null || img.isBlank()) throw new RuntimeException("Empty image data found");
            if (!img.startsWith("data:image/")) throw new RuntimeException("Invalid image format. Only JPG/PNG/WebP allowed.");
            // Size check: base64 string length * 0.75 = approx bytes
            // 5MB = 5 * 1024 * 1024 = 5242880 bytes → base64 ~ 7 MB string
            if (img.length() > 7_000_000) throw new RuntimeException("Image too large. Max 5MB per image.");
        }

        existing.addAll(base64Images);
        pg.setImages(existing);
        pgRepository.save(pg);

        log.info("Images uploaded for PG id: {} by admin: {} — total images: {}", pgId, adminEmail, existing.size());
        return "Images uploaded successfully! Total images: " + existing.size();
    }

    @Override
    @Caching(evict = {
            @CacheEvict(value = "pg-detail", key = "#pgId"),
            @CacheEvict(value = "pgs",       allEntries = true),
            @CacheEvict(value = "my-pgs",    allEntries = true),
    })
    public String deleteImage(Long pgId, int imageIndex, String adminEmail) {
        Pg pg = pgRepository.findById(pgId)
                .orElseThrow(() -> new RuntimeException("PG not found"));

        if (!pg.getAdmin().getEmail().equals(adminEmail)) {
            throw new RuntimeException("You are not authorized to modify this PG");
        }

        List<String> images = new java.util.ArrayList<>(pg.getImages());
        if (imageIndex < 0 || imageIndex >= images.size()) {
            throw new RuntimeException("Invalid image index: " + imageIndex);
        }

        images.remove(imageIndex);
        pg.setImages(images);
        pgRepository.save(pg);

        log.info("Image deleted for PG id: {} index: {} by: {}", pgId, imageIndex, adminEmail);
        return "Image deleted successfully";
    }

    @Override
    public List<String> getImages(Long pgId) {
        Pg pg = pgRepository.findById(pgId)
                .orElseThrow(() -> new RuntimeException("PG not found"));
        List<String> imgs = pg.getImages();
        return imgs != null ? imgs : new java.util.ArrayList<>();
    }


    // ════════════════════════════════════════════════════════════════════
    // ✅ SUPERADMIN METHODS — No ownership check, full authority
    // ════════════════════════════════════════════════════════════════════

    @Override
    @Caching(evict = {
            @CacheEvict(value = "pg-detail",         key = "#id"),
            @CacheEvict(value = "pgs",               allEntries = true),
            @CacheEvict(value = "my-pgs",            allEntries = true),
            @CacheEvict(value = "search-city",       allEntries = true),
            @CacheEvict(value = "search-price",      allEntries = true),
            @CacheEvict(value = "search-category",   allEntries = true),
            @CacheEvict(value = "search-city-price", allEntries = true),
    })
    public String superAdminUpdatePg(Long id, CreatePgRequest request) {
        Pg pg = pgRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("PG not found"));

        PgCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        pg.setName(request.getName());
        pg.setAddress(request.getAddress());
        pg.setCity(request.getCity());
        pg.setPrice(request.getPrice());
        pg.setDescription(request.getDescription());
        pg.setCategory(category);

        if (request.getAmenities() != null) {
            pg.setAmenities(request.getAmenities());
        }

        pgRepository.save(pg);
        log.info("SuperAdmin updated PG id: {}", id);
        return "PG Updated Successfully";
    }

    @Override
    @Caching(evict = {
            @CacheEvict(value = "pg-detail", key = "#pgId"),
            @CacheEvict(value = "pgs",       allEntries = true),
            @CacheEvict(value = "my-pgs",    allEntries = true),
    })
    public String superAdminUploadImages(Long pgId, List<String> base64Images) {
        Pg pg = pgRepository.findById(pgId)
                .orElseThrow(() -> new RuntimeException("PG not found"));

        if (base64Images == null || base64Images.isEmpty()) {
            throw new RuntimeException("No images provided");
        }

        List<String> existing = pg.getImages();
        if (existing == null) existing = new java.util.ArrayList<>();

        int totalAfter = existing.size() + base64Images.size();
        if (totalAfter > 10) {
            throw new RuntimeException("Maximum 10 images allowed. Current: " + existing.size() + ", Adding: " + base64Images.size());
        }

        for (String img : base64Images) {
            if (img == null || img.isBlank()) throw new RuntimeException("Empty image data found");
            if (!img.startsWith("data:image/")) throw new RuntimeException("Invalid image format. Only JPG/PNG/WebP allowed.");
            if (img.length() > 7_000_000) throw new RuntimeException("Image too large. Max 5MB per image.");
        }

        existing.addAll(base64Images);
        pg.setImages(existing);
        pgRepository.save(pg);

        log.info("SuperAdmin uploaded images for PG id: {} — total: {}", pgId, existing.size());
        return "Images uploaded successfully! Total images: " + existing.size();
    }

    @Override
    @Caching(evict = {
            @CacheEvict(value = "pg-detail", key = "#pgId"),
            @CacheEvict(value = "pgs",       allEntries = true),
            @CacheEvict(value = "my-pgs",    allEntries = true),
    })
    public String superAdminDeleteImage(Long pgId, int imageIndex) {
        Pg pg = pgRepository.findById(pgId)
                .orElseThrow(() -> new RuntimeException("PG not found"));

        List<String> images = new java.util.ArrayList<>(
                pg.getImages() != null ? pg.getImages() : java.util.Collections.emptyList()
        );

        if (imageIndex < 0 || imageIndex >= images.size()) {
            throw new RuntimeException("Invalid image index: " + imageIndex);
        }

        images.remove(imageIndex);
        pg.setImages(images);
        pgRepository.save(pg);

        log.info("SuperAdmin deleted image index: {} for PG id: {}", imageIndex, pgId);
        return "Image deleted successfully";
    }

}