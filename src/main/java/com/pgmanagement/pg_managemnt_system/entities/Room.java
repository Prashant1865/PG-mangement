package com.pgmanagement.pg_managemnt_system.entities;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import java.io.Serial;
import java.io.Serializable;

@Entity
@Table(name = "rooms", indexes = {
        @Index(name = "idx_room_pg", columnList = "pg_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Room implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String roomNumber;
    private int capacity;
    private int availableBeds;
    private double price;

    @ManyToOne(fetch = FetchType.EAGER)   // ← LAZY se EAGER kiya
    @JoinColumn(name = "pg_id")
    @JsonIgnoreProperties({"admin", "category", "rooms", "createdAt"})  // ← infinite loop rokne ke liye
    private Pg pg;
}