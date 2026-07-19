package com.pgmanagement.pg_managemnt_system.controller;

import com.pgmanagement.pg_managemnt_system.dto.CreateRoomRequest;
import com.pgmanagement.pg_managemnt_system.entities.Room;
import com.pgmanagement.pg_managemnt_system.service.RoomService;
import lombok.RequiredArgsConstructor;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/room")
@RequiredArgsConstructor
public class RoomController {

    private static final Logger log = LogManager.getLogger(RoomController.class);
    private final RoomService roomService;

    @PostMapping("/create")
    public String createRoom(@RequestBody CreateRoomRequest request,
                             @AuthenticationPrincipal UserDetails userDetails) {
        log.info("Create room by: {} for pgId: {}", userDetails.getUsername(), request.getPgId());
        return roomService.createRoom(request, userDetails.getUsername());
    }

    // Room - View: Public
    @GetMapping("/pg/{pgId}")
    public List<Room> getRoomsByPg(@PathVariable Long pgId) {
        return roomService.getRoomsByPg(pgId);
    }

    @DeleteMapping("/{id}")
    public String deleteRoom(@PathVariable Long id,
                             @AuthenticationPrincipal UserDetails userDetails) {
        log.warn("Delete room id: {} by: {}", id, userDetails.getUsername());
        return roomService.deleteRoom(id, userDetails.getUsername());
    }

    @PutMapping("/{id}")
    public String updateRoom(@PathVariable Long id, @RequestBody CreateRoomRequest request,
                             @AuthenticationPrincipal UserDetails userDetails) {
        log.info("Update room id: {} by: {}", id, userDetails.getUsername());
        return roomService.updateRoom(id, request, userDetails.getUsername());
    }
}