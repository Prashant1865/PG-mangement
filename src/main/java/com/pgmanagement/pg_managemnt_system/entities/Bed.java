package com.pgmanagement.pg_managemnt_system.entities;

import com.pgmanagement.pg_managemnt_system.domain.BedStatus;
import jakarta.persistence.*;
import jakarta.persistence.FetchType;
import lombok.*;
import java.io.Serial;
import java.io.Serializable;

@Entity
@Table(name = "beds", indexes = {
        @Index(name = "idx_bed_room", columnList = "room_id"),
        @Index(name = "idx_bed_status", columnList = "status")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Bed implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String bedNumber;

    @Enumerated(EnumType.STRING)
    private BedStatus status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id")
    private Room room;
}