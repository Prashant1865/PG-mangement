package com.pgmanagement.pg_managemnt_system.service;

import com.pgmanagement.pg_managemnt_system.dto.CreatePgRequest;
import com.pgmanagement.pg_managemnt_system.entities.Pg;

import java.util.List;

public interface PgService {
    String createPg(CreatePgRequest request, String adminEmail);
    List<Pg> getAllPg();
    List<Pg> getMyPgs(String adminEmail);
    Pg getPgById(Long id);
    String updatePg(Long id, CreatePgRequest request);
    String deletePg(Long id);

    // ✅ SuperAdmin — Kisi bhi PG ko update kar sakta hai (no ownership check)
    String superAdminUpdatePg(Long id, CreatePgRequest request);

    // ✅ Image Upload Methods — Admin (ownership check hoga)
    String uploadImages(Long pgId, List<String> base64Images, String adminEmail);
    String deleteImage(Long pgId, int imageIndex, String adminEmail);
    List<String> getImages(Long pgId);

    // ✅ Image Upload Methods — SuperAdmin (no ownership check)
    String superAdminUploadImages(Long pgId, List<String> base64Images);
    String superAdminDeleteImage(Long pgId, int imageIndex);
}