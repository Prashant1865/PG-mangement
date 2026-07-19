package com.pgmanagement.pg_managemnt_system.controller;

import com.pgmanagement.pg_managemnt_system.dto.PgCategoryRequest;
import com.pgmanagement.pg_managemnt_system.entities.PgCategory;
import com.pgmanagement.pg_managemnt_system.service.PgCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/category")
public class PgCategoryController {

    private final PgCategoryService pgCategoryService;

    // ADMIN create category
    @PostMapping("/admin/create")
    public String createCategory(
            @RequestBody PgCategoryRequest request) {


        return pgCategoryService.createCategory(request);
    }

    // Get all categories
    @GetMapping
    public List<PgCategory> getAllCategories() {

        return pgCategoryService.getAllCategories();
    }

    // Update category
    @PutMapping("/admin/{id}")
    public String updateCategory(
            @PathVariable Long id,
            @RequestBody PgCategoryRequest request) {

        return pgCategoryService.updateCategory(id, request);
    }

    // Delete category
    @DeleteMapping("/admin/{id}")
    public String deleteCategory(@PathVariable Long id) {

        return pgCategoryService.deleteCategory(id);
    }
}