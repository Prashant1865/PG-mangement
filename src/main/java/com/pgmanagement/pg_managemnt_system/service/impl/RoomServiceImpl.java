package com.pgmanagement.pg_managemnt_system.service.impl;

import com.pgmanagement.pg_managemnt_system.dto.CreateRoomRequest;
import com.pgmanagement.pg_managemnt_system.entities.Pg;
import com.pgmanagement.pg_managemnt_system.entities.Room;
import com.pgmanagement.pg_managemnt_system.repository.*;
import com.pgmanagement.pg_managemnt_system.service.RoomService;
import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.Caching;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RoomServiceImpl implements RoomService {

    private static final Logger log = LogManager.getLogger(RoomServiceImpl.class);

    private final RoomRepository roomRepository;
    private final PgRepository pgRepository;
    private final BedRepository bedRepository;
    private final BookingRepository bookingRepository;

    public RoomServiceImpl(RoomRepository r, PgRepository p, BedRepository b, BookingRepository bk) {
        this.roomRepository = r; this.pgRepository = p; this.bedRepository = b; this.bookingRepository = bk;
    }

    private Pg getOwnedPg(Long pgId, String adminEmail) {
        Pg pg = pgRepository.findById(pgId).orElseThrow(() -> new RuntimeException("PG not found"));
        boolean isSuperAdmin = pg.getAdmin() == null || pg.getAdmin().getRole().name().equals("ROLE_SUPER_ADMIN");
        if (!isSuperAdmin && !pg.getAdmin().getEmail().equalsIgnoreCase(adminEmail))
            throw new RuntimeException("Access Denied: You can only manage your own PG.");
        return pg;
    }

    @Override
    @Caching(evict = {
            @CacheEvict(value = "rooms", allEntries = true),
            @CacheEvict(value = "dashboard-stats", allEntries = true),
            @CacheEvict(value = "dashboard-charts", allEntries = true),
    })
    public String createRoom(CreateRoomRequest request, String adminEmail) {
        log.info("Creating room — pgId: {}, by: {}", request.getPgId(), adminEmail);
        Pg pg = getOwnedPg(request.getPgId(), adminEmail);
        Room room = Room.builder().roomNumber(request.getRoomNumber()).capacity(request.getCapacity())
                .availableBeds(request.getCapacity()).price(request.getPrice()).pg(pg).build();
        roomRepository.save(room);
        log.info("Room created — id: {}", room.getId());
        return "Room Created Successfully";
    }

    @Override
    @Cacheable(value = "rooms", key = "#pgId")
    public List<Room> getRoomsByPg(Long pgId) {
        log.info("Fetching rooms for pgId: {}", pgId);
        return roomRepository.findByPgId(pgId);
    }

    @Override
    @Caching(evict = {
            @CacheEvict(value = "rooms", allEntries = true),
            @CacheEvict(value = "dashboard-stats", allEntries = true),
            @CacheEvict(value = "dashboard-charts", allEntries = true),
    })
    public String deleteRoom(Long id, String adminEmail) {
        log.warn("Deleting room id: {} by: {}", id, adminEmail);
        Room room = roomRepository.findById(id).orElseThrow(() -> new RuntimeException("Room not found"));
        getOwnedPg(room.getPg().getId(), adminEmail);
        bookingRepository.deleteAll(bookingRepository.findByBedRoomId(id));
        bedRepository.deleteAll(bedRepository.findByRoomId(id));
        roomRepository.deleteById(id);
        log.warn("Room deleted id: {}", id);
        return "Room Deleted";
    }

    @Override
    @Caching(evict = { @CacheEvict(value = "rooms", allEntries = true) })
    public String updateRoom(Long id, CreateRoomRequest request, String adminEmail) {
        log.info("Updating room id: {} by: {}", id, adminEmail);
        Room room = roomRepository.findById(id).orElseThrow(() -> new RuntimeException("Room not found"));
        getOwnedPg(room.getPg().getId(), adminEmail);
        long existingBeds = bedRepository.findByRoomId(id).size();
        if (request.getCapacity() < existingBeds)
            throw new RuntimeException("Capacity " + request.getCapacity() + " cannot be less than existing " + existingBeds + " beds.");
        room.setRoomNumber(request.getRoomNumber()); room.setCapacity(request.getCapacity()); room.setPrice(request.getPrice());
        roomRepository.save(room);
        log.info("Room updated id: {}", id);
        return "Room Updated Successfully";
    }
}