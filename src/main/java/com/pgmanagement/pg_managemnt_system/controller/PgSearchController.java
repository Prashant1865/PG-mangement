package com.pgmanagement.pg_managemnt_system.controller;

import com.pgmanagement.pg_managemnt_system.entities.Pg;
import com.pgmanagement.pg_managemnt_system.service.PgSearchService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/search")
@RequiredArgsConstructor
public class PgSearchController {

    private final PgSearchService pgSearchService;

    @GetMapping("/city")
    public List<Pg> searchByCity(@RequestParam String city){
        return pgSearchService.searchByCity(city);
    }

    @GetMapping("/price")
    public List<Pg> searchByPrice(@RequestParam Double price){
        return pgSearchService.searchByPrice(price);
    }

    @GetMapping("/category")
    public List<Pg> searchByCategory(@RequestParam Long categoryId){
        return pgSearchService.searchByCategory(categoryId);
    }

    @GetMapping("/city-price")
    public List<Pg> searchByCityAndPrice(@RequestParam String city,
                                         @RequestParam Double price){
        return pgSearchService.searchByCityAndPrice(city, price);
    }
}