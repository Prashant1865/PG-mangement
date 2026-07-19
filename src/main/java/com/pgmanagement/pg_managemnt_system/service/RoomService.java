package com.pgmanagement.pg_managemnt_system.service;

import com.pgmanagement.pg_managemnt_system.dto.CreateRoomRequest;
import com.pgmanagement.pg_managemnt_system.entities.Room;
import java.util.List;

public interface RoomService {

    /**
     * Naya Room create karne ke liye.
     * @param request Room details (room number, capacity, price, etc.)
     * @param adminEmail Request karne wale admin ki email (Ownership check ke liye)
     * @return Success message
     */
    String createRoom(CreateRoomRequest request, String adminEmail);

    /**
     * Kisi specific PG ke saare rooms ki list fetch karne ke liye.
     * @param pgId PG ki unique ID
     * @return List of Rooms
     */
    List<Room> getRoomsByPg(Long pgId);

    /**
     * Room delete karne ke liye (Saath mein associated beds aur bookings bhi delete honge).
     * @param id Room ki unique ID
     * @param adminEmail Request karne wale admin ki email
     * @return Success message
     */
    String deleteRoom(Long id, String adminEmail);

    /**
     * Room ki details update karne ke liye (Capacity, Price etc).
     * @param id Room ki unique ID
     * @param request Updated room details
     * @param adminEmail Request karne wale admin ki email
     * @return Success message
     */
    String updateRoom(Long id, CreateRoomRequest request, String adminEmail);
}