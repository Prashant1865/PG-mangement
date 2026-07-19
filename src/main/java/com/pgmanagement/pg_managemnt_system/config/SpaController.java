package com.pgmanagement.pg_managemnt_system.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

/**
 * ✅ SpaController — React frontend routes ko index.html forward karega
 *
 * IMPORTANT: /pg/{id} yahan NAHI hai kyunki PgController (REST) se conflict hoga.
 *            Uske liye WebConfig.java ka PathResourceResolver SPA fallback kaam karega.
 */
@Controller
public class SpaController {

    @RequestMapping(value = {
            "/login",
            "/register",
            "/forgot-password",
            "/pg-list",
            "/my-bookings",
            "/my-complaints",
            "/ai-features",
            "/profile",
            "/admin",
            "/about-us",
            "/blog",
            "/terms",
            "/privacy",
            "/careers",
            "/cyber",
            "/investor",
            "/support",
            "/pg/city/{city:[a-zA-Z]+}",
    })
    public String forwardToIndex() {
        return "forward:/index.html";
    }
}