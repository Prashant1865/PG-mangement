package com.pgmanagement.pg_managemnt_system.controller;

import com.pgmanagement.pg_managemnt_system.dto.AmenityRequest;
import com.pgmanagement.pg_managemnt_system.entities.Pg;
import com.pgmanagement.pg_managemnt_system.repository.PgRepository;
import com.pgmanagement.pg_managemnt_system.service.impl.PgServiceImpl;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/pg/admin/amenities")
@RequiredArgsConstructor
public class AmenityController {

    private static final Logger log = LogManager.getLogger(AmenityController.class);

    private final PgServiceImpl pgService;
    private final PgRepository pgRepository;

    // ✅ Admin ki specific PG ki amenities update karo
    @PutMapping("/update")
    public String updateAmenities(
            @RequestBody AmenityRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        log.info("Updating amenities for PG id: {} by admin: {}", request.getPgId(), userDetails.getUsername());
        return pgService.updateAmenities(request.getPgId(), request.getAmenities(), userDetails.getUsername());
    }

    // ✅ Admin ke saare PGs ki amenities fetch karo (dashboard ke liye)
    @GetMapping("/my-pgs-amenities")
    public List<Pg> getMyPgsWithAmenities(@AuthenticationPrincipal UserDetails userDetails) {
        log.info("Fetching PGs with amenities for admin: {}", userDetails.getUsername());
        return pgRepository.findByAdminEmail(userDetails.getUsername());
    }
}