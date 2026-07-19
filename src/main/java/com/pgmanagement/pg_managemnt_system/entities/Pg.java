package com.pgmanagement.pg_managemnt_system.entities;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.*;
import lombok.*;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pg", indexes = {
        @Index(name = "idx_pg_city",  columnList = "city"),
        @Index(name = "idx_pg_price", columnList = "price"),
        @Index(name = "idx_pg_admin", columnList = "admin_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Pg implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    private static final ObjectMapper mapper = new ObjectMapper();

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String address;
    private String city;
    private Double price;

    @Column(columnDefinition = "TEXT")
    private String description;

    @JsonIgnore
    private LocalDateTime createdAt;


    @JsonIgnore
    @Column(name = "amenities_raw", length = 2000)
    private String amenitiesRaw;

    @JsonProperty("amenities")
    @Transient
    public List<String> getAmenities() {
        if (amenitiesRaw == null || amenitiesRaw.isBlank()) {
            return new ArrayList<>();
        }

        // Step 1: JSON array parse karo (naya format)
        String trimmed = amenitiesRaw.trim();
        if (trimmed.startsWith("[")) {
            try {
                List<String> parsed = mapper.readValue(trimmed, new TypeReference<List<String>>() {});
                return parsed != null ? parsed : new ArrayList<>();
            } catch (JsonProcessingException e) {
                // JSON malformed hai — fallback to comma split
            }
        }

        // Step 2: Purana comma-separated format — migration fallback
        // Yeh tab chalega jab DB mein purana data ho
        // Agle save pe automatically JSON format mein convert ho jaayega
        List<String> list = new ArrayList<>();
        for (String s : amenitiesRaw.split(",")) {
            String t = s.trim();
            if (!t.isEmpty()) list.add(t);
        }
        return list;
    }

    public void setAmenities(List<String> amenities) {
        if (amenities == null || amenities.isEmpty()) {
            this.amenitiesRaw = "[]";
            return;
        }
        try {
            // Hamesha JSON format mein save karo
            this.amenitiesRaw = mapper.writeValueAsString(amenities);
        } catch (JsonProcessingException e) {
            // Yeh practically kabhi nahi hoga — String list JSON mein fail nahi hoti
            this.amenitiesRaw = "[]";
        }
    }

    // ─── Images (pehle se JSON tha — koi change nahi) ────────────────────────

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id")
    private PgCategory category;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "admin_id")
    @JsonIgnoreProperties({"password", "profilePhoto", "createdDate", "gender", "status", "role", "phone"})
    private User admin;

    @JsonIgnore
    @Column(name = "images_json", columnDefinition = "LONGTEXT")
    private String imagesJson;

    @JsonProperty("images")
    @Transient
    public List<String> getImages() {
        if (this.imagesJson == null || this.imagesJson.isBlank()) {
            return new ArrayList<>();
        }
        try {
            return mapper.readValue(this.imagesJson, new TypeReference<List<String>>() {});
        } catch (JsonProcessingException e) {
            return new ArrayList<>();
        }
    }

    public void setImages(List<String> images) {
        if (images == null || images.isEmpty()) {
            this.imagesJson = "[]";
        } else {
            try {
                this.imagesJson = mapper.writeValueAsString(images);
            } catch (JsonProcessingException e) {
                this.imagesJson = "[]";
            }
        }
    }
}