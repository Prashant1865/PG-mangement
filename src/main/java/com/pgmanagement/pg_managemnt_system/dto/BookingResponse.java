package com.pgmanagement.pg_managemnt_system.dto;

import com.pgmanagement.pg_managemnt_system.entities.Booking;
import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BookingResponse {

    private Long id;
    private String status;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;

    // Bed info
    private Long bedId;
    private String bedNumber;

    // Room info
    private Long roomId;
    private String roomNumber;
    private Double roomPrice;

    // PG info
    private Long pgId;
    private String pgName;
    private String pgCity;
    private String pgAddress;

    // Category
    private String categoryName;

    public static BookingResponse from(Booking b) {
        BookingResponse res = new BookingResponse();
        res.setId(b.getId());
        res.setStatus(b.getStatus() != null ? b.getStatus().name() : null);
        res.setCheckInDate(b.getCheckInDate());
        res.setCheckOutDate(b.getCheckOutDate());

        if (b.getBed() != null) {
            res.setBedId(b.getBed().getId());
            res.setBedNumber(b.getBed().getBedNumber());

            if (b.getBed().getRoom() != null) {
                res.setRoomId(b.getBed().getRoom().getId());
                res.setRoomNumber(b.getBed().getRoom().getRoomNumber());
                res.setRoomPrice(b.getBed().getRoom().getPrice());

                if (b.getBed().getRoom().getPg() != null) {
                    res.setPgId(b.getBed().getRoom().getPg().getId());
                    res.setPgName(b.getBed().getRoom().getPg().getName());
                    res.setPgCity(b.getBed().getRoom().getPg().getCity());
                    res.setPgAddress(b.getBed().getRoom().getPg().getAddress());

                    if (b.getBed().getRoom().getPg().getCategory() != null) {
                        res.setCategoryName(b.getBed().getRoom().getPg().getCategory().getName());
                    }
                }
            }
        }
        return res;
    }
}