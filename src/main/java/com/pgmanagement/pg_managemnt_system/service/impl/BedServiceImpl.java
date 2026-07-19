package com.pgmanagement.pg_managemnt_system.service.impl;

import com.pgmanagement.pg_managemnt_system.domain.BedStatus;
import com.pgmanagement.pg_managemnt_system.dto.CreateBedRequest;
import com.pgmanagement.pg_managemnt_system.entities.Bed;
import com.pgmanagement.pg_managemnt_system.entities.Pg;
import com.pgmanagement.pg_managemnt_system.entities.Room;
import com.pgmanagement.pg_managemnt_system.repository.BedRepository;
import com.pgmanagement.pg_managemnt_system.repository.BookingRepository;
import com.pgmanagement.pg_managemnt_system.repository.RoomRepository;
import com.pgmanagement.pg_managemnt_system.service.BedService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BedServiceImpl implements BedService {

    private final BedRepository bedRepository;
    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;

    private void recalculateAvailableBeds(Room room) {
        long availCount = bedRepository.findByRoomId(room.getId())
                .stream()
                .filter(b -> b.getStatus() == BedStatus.AVAILABLE)
                .count();
        room.setAvailableBeds((int) availCount);
        roomRepository.save(room);
    }

    // ✅ Helper: check karo ki yeh room is admin ka hi PG ka hai
    private Room getOwnedRoom(Long roomId, String adminEmail) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("Room not found"));

        Pg pg = room.getPg();
        boolean isSuperAdmin = pg.getAdmin() == null ||
                pg.getAdmin().getRole().name().equals("ROLE_SUPER_ADMIN");

        if (!isSuperAdmin && !pg.getAdmin().getEmail().equalsIgnoreCase(adminEmail)) {
            throw new RuntimeException("Access Denied: Aap sirf apne PG ke room mein bed add kar sakte hain.");
        }
        return room;
    }

    @Override
    public String createBed(CreateBedRequest request, String adminEmail) {
        Room room = getOwnedRoom(request.getRoomId(), adminEmail);

        long existingBeds = bedRepository.findByRoomId(room.getId()).size();
        if (existingBeds >= room.getCapacity()) {
            throw new RuntimeException(
                    "Cannot add more beds. Room capacity is " + room.getCapacity() +
                            " and already has " + existingBeds + " bed(s)."
            );
        }

        boolean duplicateExists = bedRepository.findByRoomId(room.getId())
                .stream()
                .anyMatch(b -> b.getBedNumber().equalsIgnoreCase(request.getBedNumber()));

        if (duplicateExists) {
            throw new RuntimeException(
                    "Bed number '" + request.getBedNumber() + "' already exists in this room."
            );
        }

        Bed bed = Bed.builder()
                .bedNumber(request.getBedNumber())
                .status(BedStatus.AVAILABLE)
                .room(room)
                .build();

        bedRepository.save(bed);
        recalculateAvailableBeds(room);

        return "Bed Created Successfully";
    }

    @Override
    public List<Bed> getBedsByRoom(Long roomId) {
        return bedRepository.findByRoomId(roomId);
    }

    @Override
    public String deleteBed(Long id, String adminEmail) {
        Bed bed = bedRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Bed not found"));

        // Ownership check via room → pg → admin
        Room room = getOwnedRoom(bed.getRoom().getId(), adminEmail);

        bookingRepository.deleteAll(bookingRepository.findByBedId(id));
        bedRepository.deleteById(id);
        recalculateAvailableBeds(room);

        return "Bed Deleted Successfully";
    }
}