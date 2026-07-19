package com.pgmanagement.pg_managemnt_system.controller;

import com.pgmanagement.pg_managemnt_system.dto.CreatePgRequest;
import com.pgmanagement.pg_managemnt_system.entities.Pg;
import com.pgmanagement.pg_managemnt_system.service.PgService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/pg")
@RequiredArgsConstructor
public class PgController {

    private static final Logger log = LogManager.getLogger(PgController.class);
    private final PgService pgService;

    @PostMapping("/admin/create")
    public String createPg(@RequestBody CreatePgRequest request,
                           @AuthenticationPrincipal UserDetails userDetails) {
        log.info("Create PG by: {} — name: {}", userDetails.getUsername(), request.getName());
        return pgService.createPg(request, userDetails.getUsername());
    }

    @GetMapping
    public List<Pg> getAllPg() {
        log.debug("Fetching all PGs");
        return pgService.getAllPg();
    }

    @GetMapping("/admin/my-pgs")
    public List<Pg> getMyPgs(@AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) return List.of();
        log.info("Fetching my PGs for: {}", userDetails.getUsername());
        return pgService.getMyPgs(userDetails.getUsername());
    }

    @GetMapping("/{id}")
    public Pg getPgById(@PathVariable Long id) {
        log.info("Fetching PG id: {}", id);
        return pgService.getPgById(id);
    }

    // ── Admin update (sirf apna PG) ──────────────────────────────────────
    @PutMapping("/admin/{id}")
    public String updatePg(@PathVariable Long id, @RequestBody CreatePgRequest request,
                           @AuthenticationPrincipal UserDetails userDetails) {
        log.info("Update PG id: {} by: {}", id, userDetails != null ? userDetails.getUsername() : "unknown");
        return pgService.updatePg(id, request);
    }

    @DeleteMapping("/admin/{id}")
    public String deletePg(@PathVariable Long id) {
        log.warn("Delete PG id: {}", id);
        return pgService.deletePg(id);
    }

    // ════════════════════════════════════════════════
    // ✅ SUPERADMIN — Kisi bhi PG ko edit/delete kar sakta hai
    // ════════════════════════════════════════════════

    @PutMapping("/superadmin/{id}")
    public String superAdminUpdatePg(@PathVariable Long id, @RequestBody CreatePgRequest request,
                                     @AuthenticationPrincipal UserDetails userDetails) {
        log.info("SuperAdmin update PG id: {} by: {}", id, userDetails.getUsername());
        return pgService.superAdminUpdatePg(id, request);
    }

    @DeleteMapping("/superadmin/{id}")
    public String superAdminDeletePg(@PathVariable Long id,
                                     @AuthenticationPrincipal UserDetails userDetails) {
        log.warn("SuperAdmin delete PG id: {} by: {}", id, userDetails.getUsername());
        return pgService.deletePg(id);
    }

    // ════════════════════════════════════════════════
    // ✅ IMAGE UPLOAD ENDPOINTS
    // ════════════════════════════════════════════════

    // Admin apne PG ki images upload kare (ownership check hoga)
    @PostMapping("/admin/{pgId}/images")
    public String uploadImages(
            @PathVariable Long pgId,
            @RequestBody Map<String, List<String>> body,
            @AuthenticationPrincipal UserDetails userDetails) {
        log.info("Image upload for PG id: {} by: {}", pgId, userDetails.getUsername());
        List<String> images = body.get("images");
        return pgService.uploadImages(pgId, images, userDetails.getUsername());
    }

    // SuperAdmin kisi bhi PG ki images upload kare (no ownership check)
    @PostMapping("/superadmin/{pgId}/images")
    public String superAdminUploadImages(
            @PathVariable Long pgId,
            @RequestBody Map<String, List<String>> body,
            @AuthenticationPrincipal UserDetails userDetails) {
        log.info("SuperAdmin image upload for PG id: {} by: {}", pgId, userDetails.getUsername());
        List<String> images = body.get("images");
        return pgService.superAdminUploadImages(pgId, images);
    }

    // Admin apne PG ki specific image delete kare
    @DeleteMapping("/admin/{pgId}/images/{index}")
    public String deleteImage(
            @PathVariable Long pgId,
            @PathVariable int index,
            @AuthenticationPrincipal UserDetails userDetails) {
        log.info("Delete image index: {} for PG: {} by: {}", index, pgId, userDetails.getUsername());
        return pgService.deleteImage(pgId, index, userDetails.getUsername());
    }

    // SuperAdmin kisi bhi PG ki specific image delete kare
    @DeleteMapping("/superadmin/{pgId}/images/{index}")
    public String superAdminDeleteImage(
            @PathVariable Long pgId,
            @PathVariable int index,
            @AuthenticationPrincipal UserDetails userDetails) {
        log.info("SuperAdmin delete image index: {} for PG: {} by: {}", index, pgId, userDetails.getUsername());
        return pgService.superAdminDeleteImage(pgId, index);
    }

    // GET /pg/{pgId}/images — public endpoint to view images
    @GetMapping("/{pgId}/images")
    public List<String> getImages(@PathVariable Long pgId) {
        return pgService.getImages(pgId);
    }
}