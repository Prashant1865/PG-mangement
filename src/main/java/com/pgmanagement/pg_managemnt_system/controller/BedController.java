package com.pgmanagement.pg_managemnt_system.controller;

import com.pgmanagement.pg_managemnt_system.domain.BedStatus;
import com.pgmanagement.pg_managemnt_system.domain.BookingStatus;
import com.pgmanagement.pg_managemnt_system.dto.CreateBedRequest;
import com.pgmanagement.pg_managemnt_system.entities.Bed;
import com.pgmanagement.pg_managemnt_system.entities.Booking;
import com.pgmanagement.pg_managemnt_system.repository.BedRepository;
import com.pgmanagement.pg_managemnt_system.repository.BookingRepository;
import com.pgmanagement.pg_managemnt_system.service.BedService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/bed")
@RequiredArgsConstructor
public class BedController {

    private static final Logger log = LogManager.getLogger(BedController.class);

    private final BedService bedService;
    private final BedRepository bedRepository;
    private final BookingRepository bookingRepository;

    @PostMapping("/create")
    public String createBed(@RequestBody CreateBedRequest request,
                            @AuthenticationPrincipal UserDetails userDetails) {
        log.info("Create bed for roomId: {} by: {}", request.getRoomId(), userDetails.getUsername());
        return bedService.createBed(request, userDetails.getUsername());
    }

    @GetMapping("/room/{roomId}")
    public List<Map<String, Object>> getBedsByRoom(@PathVariable Long roomId) {
        log.info("Fetching beds for roomId: {}", roomId);
        return buildBedList(roomId);
    }

    @GetMapping("/room/{roomId}/details")
    public List<Map<String, Object>> getBedDetails(@PathVariable Long roomId) {
        log.info("Fetching bed details for roomId: {}", roomId);
        return buildBedList(roomId);
    }

    // ✅ Ek hi method — dono endpoints use karte hain
    private List<Map<String, Object>> buildBedList(Long roomId) {
        List<Bed> beds = bedRepository.findByRoomId(roomId);
        List<Map<String, Object>> result = new ArrayList<>();

        for (Bed bed : beds) {
            Map<String, Object> bedMap = new HashMap<>();
            bedMap.put("id", bed.getId());
            bedMap.put("bedNumber", bed.getBedNumber() != null ? bed.getBedNumber() : "");
            bedMap.put("status", bed.getStatus() != null ? bed.getStatus().name() : "AVAILABLE");

            // ✅ Agar BOOKED hai toh booking details bhi add karo
            if (bed.getStatus() == BedStatus.BOOKED) {
                Optional<Booking> bookingOpt = bookingRepository
                        .findByBedIdAndStatus(bed.getId(), BookingStatus.CONFIRMED);

                if (bookingOpt.isPresent()) {
                    Booking booking = bookingOpt.get();
                    Map<String, Object> bookingMap = new HashMap<>();
                    bookingMap.put("id", booking.getId());
                    bookingMap.put("status", booking.getStatus().name());
                    bookingMap.put("checkInDate",
                            booking.getCheckInDate() != null ? booking.getCheckInDate().toString() : "");
                    bookingMap.put("checkOutDate",
                            booking.getCheckOutDate() != null ? booking.getCheckOutDate().toString() : "");

                    if (booking.getUser() != null) {
                        Map<String, Object> userMap = new HashMap<>();
                        userMap.put("id", booking.getUser().getId());
                        userMap.put("name", booking.getUser().getName() != null ? booking.getUser().getName() : "");
                        userMap.put("email", booking.getUser().getEmail() != null ? booking.getUser().getEmail() : "");
                        userMap.put("phone", booking.getUser().getPhone() != null ? booking.getUser().getPhone() : "");
                        bookingMap.put("user", userMap);
                    }
                    bedMap.put("booking", bookingMap);
                }
            }
            result.add(bedMap);
        }

        log.info("Returning {} beds for roomId: {}", result.size(), roomId);
        return result;
    }

    @DeleteMapping("/{id}")
    public String deleteBed(@PathVariable Long id,
                            @AuthenticationPrincipal UserDetails userDetails) {
        log.warn("Delete bed id: {} by: {}", id, userDetails.getUsername());
        return bedService.deleteBed(id, userDetails.getUsername());
    }
}