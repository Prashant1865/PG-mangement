package com.pgmanagement.pg_managemnt_system.service;

import com.pgmanagement.pg_managemnt_system.dto.PgCategoryRequest;
import com.pgmanagement.pg_managemnt_system.entities.PgCategory;

import java.util.List;

public interface PgCategoryService {

    String createCategory(PgCategoryRequest request);

    List<PgCategory> getAllCategories();

    String updateCategory(Long id, PgCategoryRequest request);

    String deleteCategory(Long id);
}