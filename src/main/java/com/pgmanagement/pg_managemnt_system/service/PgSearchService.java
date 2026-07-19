package com.pgmanagement.pg_managemnt_system.service;

import com.pgmanagement.pg_managemnt_system.entities.Pg;

import java.util.List;

public interface PgSearchService {


    List<Pg> searchByCity(String city);
    List<Pg> searchByPrice(Double price);
    List<Pg> searchByCategory(Long categoryId);
    List<Pg> searchByCityAndPrice(String city, Double price);


    List<Pg> advancedFilter(String city, Double minPrice, Double maxPrice,
                            Long categoryId, String amenities,
                            Double minRating, String sortBy);
}