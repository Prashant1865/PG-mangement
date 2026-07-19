package com.pgmanagement.pg_managemnt_system.repository;

import com.pgmanagement.pg_managemnt_system.entities.Pg;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PgRepository extends JpaRepository<Pg, Long> {


    List<Pg> findByCityContainingIgnoreCase(String city);

    List<Pg> findByPriceLessThanEqual(Double price);

    List<Pg> findByCategoryId(Long categoryId);

    List<Pg> findByCityContainingIgnoreCaseAndPriceLessThanEqual(String city, Double price);

    @Query("SELECT p FROM Pg p LEFT JOIN FETCH p.category WHERE p.admin.email = :email")
    List<Pg> findByAdminEmail(@Param("email") String email);

    @Query("SELECT p FROM Pg p LEFT JOIN FETCH p.category WHERE p.admin.id = :id")
    List<Pg> findByAdminId(@Param("id") Long id);

    @Query("""
        SELECT DISTINCT p FROM Pg p
        LEFT JOIN p.category c
        WHERE (:city        IS NULL OR LOWER(p.city) LIKE LOWER(CONCAT('%', :city, '%')))
        AND   (:minPrice    IS NULL OR p.price >= :minPrice)
        AND   (:maxPrice    IS NULL OR p.price <= :maxPrice)
        AND   (:categoryId  IS NULL OR c.id = :categoryId)
        AND   (:amenity1    IS NULL OR LOWER(p.amenitiesRaw) LIKE LOWER(CONCAT('%', :amenity1, '%'))
                                    OR LOWER(p.description)  LIKE LOWER(CONCAT('%', :amenity1, '%')))
        AND   (:amenity2    IS NULL OR LOWER(p.amenitiesRaw) LIKE LOWER(CONCAT('%', :amenity2, '%'))
                                    OR LOWER(p.description)  LIKE LOWER(CONCAT('%', :amenity2, '%')))
        AND   (:amenity3    IS NULL OR LOWER(p.amenitiesRaw) LIKE LOWER(CONCAT('%', :amenity3, '%'))
                                    OR LOWER(p.description)  LIKE LOWER(CONCAT('%', :amenity3, '%')))
    """)
    List<Pg> findByAdvancedFilters(
            @Param("city")       String  city,
            @Param("minPrice")   Double  minPrice,
            @Param("maxPrice")   Double  maxPrice,
            @Param("categoryId") Long    categoryId,
            @Param("amenity1")   String  amenity1,
            @Param("amenity2")   String  amenity2,
            @Param("amenity3")   String  amenity3
    );



    @Query("""
        SELECT p, COALESCE(AVG(r.rating), 0.0) as avgRating
        FROM Pg p
        LEFT JOIN Review r ON r.pg.id = p.id
        GROUP BY p.id
        HAVING COALESCE(AVG(r.rating), 0.0) >= :minRating
        ORDER BY avgRating DESC
    """)
    List<Object[]> findPgsWithMinRating(@Param("minRating") Double minRating);
}