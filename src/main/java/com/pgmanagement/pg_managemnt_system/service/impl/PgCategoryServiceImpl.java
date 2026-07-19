package com.pgmanagement.pg_managemnt_system.service.impl;

import com.pgmanagement.pg_managemnt_system.dto.PgCategoryRequest;
import com.pgmanagement.pg_managemnt_system.entities.PgCategory;
import com.pgmanagement.pg_managemnt_system.repository.PgCategoryRepository;
import com.pgmanagement.pg_managemnt_system.service.PgCategoryService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PgCategoryServiceImpl implements PgCategoryService {

    private static final Logger log = LogManager.getLogger(PgCategoryServiceImpl.class);

    private final PgCategoryRepository pgCategoryRepository;

    // ✅ Allowed categories — sirf yahi 3 allowed hain
    private static final List<String> ALLOWED_CATEGORIES = List.of("Boys", "Girls", "Co-ed");

    // ✅ Name normalize karo — Boys/BOYS/boys → "Boys", Girls → "Girls", Co-ed → "Co-ed"
    private String normalizeName(String input) {
        if (input == null || input.isBlank())
            throw new RuntimeException("Category name is required.");

        String trimmed = input.trim().toLowerCase();

        if (trimmed.equals("boys") || trimmed.equals("boy"))
            return "Boys";
        if (trimmed.equals("girls") || trimmed.equals("girl"))
            return "Girls";
        if (trimmed.equals("co-ed") || trimmed.equals("coed") || trimmed.equals("co ed"))
            return "Co-ed";

        throw new RuntimeException(
                "Invalid category! Sirf 'Boys', 'Girls', ya 'Co-ed' allowed hai."
        );
    }

    @Override
    @Caching(evict = {
            @CacheEvict(value = "categories",      allEntries = true),
            @CacheEvict(value = "search-category", allEntries = true),
    })
    public String createCategory(PgCategoryRequest request) {
        String normalizedName = normalizeName(request.getName());

        // ✅ Duplicate check — same category pehle se exist toh nahi karti
        boolean exists = pgCategoryRepository.findAll()
                .stream()
                .anyMatch(c -> c.getName().equalsIgnoreCase(normalizedName));

        if (exists) {
            log.warn("Category already exists: {}", normalizedName);
            throw new RuntimeException("'" + normalizedName + "' category pehle se exist karti hai!");
        }

        PgCategory category = PgCategory.builder()
                .name(normalizedName)
                .description(request.getDescription())
                .createdAt(LocalDateTime.now())
                .build();

        pgCategoryRepository.save(category);
        log.info("Category created: {}", normalizedName);
        return "Category '" + normalizedName + "' created successfully!";
    }

    @Override
    @Cacheable(value = "categories")
    public List<PgCategory> getAllCategories() {
        return pgCategoryRepository.findAll();
    }

    @Override
    @Caching(evict = {
            @CacheEvict(value = "categories",      allEntries = true),
            @CacheEvict(value = "search-category", allEntries = true),
            @CacheEvict(value = "pgs",             allEntries = true),
    })
    public String updateCategory(Long id, PgCategoryRequest request) {
        PgCategory category = pgCategoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category Not Found"));

        String normalizedName = normalizeName(request.getName());

        // ✅ Duplicate check — koi aur category same naam se toh nahi hai
        boolean exists = pgCategoryRepository.findAll()
                .stream()
                .anyMatch(c -> c.getName().equalsIgnoreCase(normalizedName)
                        && !c.getId().equals(id));

        if (exists) {
            throw new RuntimeException("'" + normalizedName + "' category pehle se exist karti hai!");
        }

        category.setName(normalizedName);
        category.setDescription(request.getDescription());
        pgCategoryRepository.save(category);
        log.info("Category updated: {}", normalizedName);
        return "Category updated successfully!";
    }

    @Override
    @Caching(evict = {
            @CacheEvict(value = "categories",      allEntries = true),
            @CacheEvict(value = "search-category", allEntries = true),
            @CacheEvict(value = "pgs",             allEntries = true),
    })
    public String deleteCategory(Long id) {
        pgCategoryRepository.deleteById(id);
        log.warn("Category deleted id: {}", id);
        return "Category Deleted Successfully";
    }
}