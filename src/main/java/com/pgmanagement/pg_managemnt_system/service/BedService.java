package com.pgmanagement.pg_managemnt_system.service;

import com.pgmanagement.pg_managemnt_system.dto.CreateBedRequest;
import com.pgmanagement.pg_managemnt_system.entities.Bed;
import java.util.List;

public interface BedService {

    /**
     * Naya bed create karne ke liye.
     * @param request Bed ki details (room ID, bed number etc.)
     * @param adminEmail Jo admin request kar raha hai uski email (Ownership check ke liye)
     * @return Success message
     */
    String createBed(CreateBedRequest request, String adminEmail);

    /**
     * Kisi specific room ke saare beds fetch karne ke liye.
     * @param roomId Room ki ID
     * @return List of Beds
     */
    List<Bed> getBedsByRoom(Long roomId);

    /**
     * Bed delete karne ke liye.
     * @param id Bed ki unique ID
     * @param adminEmail Jo admin delete kar raha hai uski email
     * @return Success message
     */
    String deleteBed(Long id, String adminEmail);
}