package com.pgmanagement.pg_managemnt_system.security;

import com.pgmanagement.pg_managemnt_system.service.CustomUserDetailsService;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.*;
import org.springframework.security.authentication.dao.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.*;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.*;

import java.util.List;

@Configuration
@RequiredArgsConstructor
@org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity
public class SecurityConfig {

    private final JwtFilter jwtFilter;
    private final CustomUserDetailsService userDetailsService;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )
                .authorizeHttpRequests(auth -> auth

                        // ✅ Static files aur React SPA routes — koi auth nahi chahiye
                        .requestMatchers(
                                "/",
                                "/index.html",
                                "/favicon.ico",
                                "/assets/**",
                                "/*.js",
                                "/*.css",
                                "/*.png",
                                "/*.jpg",
                                "/*.jpeg",
                                "/*.svg",
                                "/*.ico",
                                // React Router frontend pages — refresh pe index.html milega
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
                                "/pg/city/**"
                        ).permitAll()

                        // ── Public — Auth ─────────────────────────────────────────
                        .requestMatchers(
                                "/auth/register",
                                "/auth/register/send-otp",
                                "/auth/register/verify-otp",
                                "/auth/login",
                                "/auth/send-otp",
                                "/auth/reset-password",
                                "/test/**"
                        ).permitAll()
                        .requestMatchers(HttpMethod.GET,  "/auth/ping").permitAll()
                        .requestMatchers(HttpMethod.PUT,  "/auth/profile/update").authenticated()

                        // ── SuperAdmin ────────────────────────────────────────────
                        .requestMatchers("/superadmin/**").hasAuthority("ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET, "/api/superadmin/list").hasAuthority("ROLE_SUPER_ADMIN")
                        .requestMatchers("/api/superadmin/**").hasAuthority("ROLE_SUPER_ADMIN")

                        // ── PG ────────────────────────────────────────────────────
                        .requestMatchers(HttpMethod.POST,   "/pg/admin/create").hasAnyAuthority("ROLE_SUPER_ADMIN", "ROLE_ADMIN")
                        .requestMatchers(HttpMethod.GET,    "/pg/admin/my-pgs").hasAnyAuthority("ROLE_SUPER_ADMIN", "ROLE_ADMIN")
                        .requestMatchers(HttpMethod.PUT,    "/pg/admin/amenities/update").hasAnyAuthority("ROLE_SUPER_ADMIN", "ROLE_ADMIN")
                        .requestMatchers(HttpMethod.GET,    "/pg/admin/amenities/my-pgs-amenities").hasAnyAuthority("ROLE_SUPER_ADMIN", "ROLE_ADMIN")
                        .requestMatchers(HttpMethod.PUT,    "/pg/admin/**").hasAuthority("ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/pg/admin/**").hasAuthority("ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.POST,   "/pg/admin/*/images").hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/pg/admin/*/images/*").hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        // ── SuperAdmin — Kisi bhi PG pe full authority ──────────
                        .requestMatchers(HttpMethod.PUT,    "/pg/superadmin/**").hasAuthority("ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/pg/superadmin/**").hasAuthority("ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.POST,   "/pg/superadmin/**").hasAuthority("ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET,    "/pg/*/images").permitAll()
                        .requestMatchers(HttpMethod.GET,    "/pg").permitAll()
                        .requestMatchers(HttpMethod.GET,    "/pg/**").permitAll()

                        // ── Room ──────────────────────────────────────────────────
                        .requestMatchers(HttpMethod.POST,   "/room/create").hasAnyAuthority("ROLE_SUPER_ADMIN", "ROLE_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/room/**").hasAnyAuthority("ROLE_SUPER_ADMIN", "ROLE_ADMIN")
                        .requestMatchers(HttpMethod.PUT,    "/room/**").hasAnyAuthority("ROLE_SUPER_ADMIN", "ROLE_ADMIN")
                        .requestMatchers(HttpMethod.GET,    "/room/pg/**").permitAll()

                        // ── Search — Public ───────────────────────────────────────
                        .requestMatchers(HttpMethod.GET, "/search/**").permitAll()

                        // ── Category ──────────────────────────────────────────────
                        .requestMatchers(HttpMethod.GET, "/category/**").permitAll()
                        .requestMatchers("/category/admin/**").hasAnyAuthority("ROLE_SUPER_ADMIN", "ROLE_ADMIN")

                        // ── Payment ───────────────────────────────────────────────
                        .requestMatchers(HttpMethod.POST, "/payment/create-order").hasAuthority("ROLE_USER")
                        .requestMatchers(HttpMethod.POST, "/payment/verify").hasAuthority("ROLE_USER")
                        .requestMatchers(HttpMethod.GET,  "/payment/user/**").hasAnyAuthority("ROLE_USER", "ROLE_ADMIN", "ROLE_SUPER_ADMIN")

                        // ── Booking ───────────────────────────────────────────────
                        // FIX: Saare booking endpoints authenticated hone chahiye
                        // Controller andar ownership check karta hai
                        .requestMatchers(HttpMethod.POST,   "/booking/create").hasAuthority("ROLE_USER")
                        .requestMatchers(HttpMethod.GET,    "/booking/user/**").authenticated()
                        .requestMatchers(HttpMethod.GET,    "/booking/search/**").authenticated()
                        // FIX: Cancel sirf authenticated users kar sakte hain
                        // Controller andar check karta hai ki booking owner hai ya nahi
                        .requestMatchers(HttpMethod.PUT,    "/booking/cancel/**").authenticated()
                        // Admin cancel — sirf admin/superadmin
                        .requestMatchers(HttpMethod.DELETE, "/booking/*/cancel-by-admin").hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")

                        // ── Review ────────────────────────────────────────────────
                        .requestMatchers(HttpMethod.GET,  "/review/pg/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/review/create").hasAuthority("ROLE_USER")
                        .requestMatchers(HttpMethod.PUT,  "/review/**").hasAuthority("ROLE_USER")

                        // ── Bed ───────────────────────────────────────────────────
                        .requestMatchers(HttpMethod.GET,    "/bed/room/**").permitAll()
                        .requestMatchers(HttpMethod.POST,   "/bed/create").hasAnyAuthority("ROLE_SUPER_ADMIN", "ROLE_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/bed/**").hasAnyAuthority("ROLE_SUPER_ADMIN", "ROLE_ADMIN")

                        // ── Dashboard ─────────────────────────────────────────────
                        .requestMatchers("/admin/dashboard/**").permitAll()

                        // ── Complaint ─────────────────────────────────────────────
                        .requestMatchers(HttpMethod.POST,   "/complaint/create").hasAuthority("ROLE_USER")
                        .requestMatchers(HttpMethod.POST,   "/complaint/raise").hasAuthority("ROLE_USER")
                        .requestMatchers(HttpMethod.GET,    "/complaint/my/**").hasAnyAuthority("ROLE_USER", "ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET,    "/complaint/user/**").hasAnyAuthority("ROLE_USER", "ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET,    "/complaint/admin").hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET,    "/complaint/all").hasAuthority("ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.PUT,    "/complaint/reply/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/complaint/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")

                        // ── Maintenance Request ───────────────────────────────────
                        .requestMatchers(HttpMethod.POST,   "/maintenance/raise").hasAuthority("ROLE_USER")
                        .requestMatchers(HttpMethod.GET,    "/maintenance/my/**").hasAnyAuthority("ROLE_USER", "ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET,    "/maintenance/admin").hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET,    "/maintenance/admin/filter").hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET,    "/maintenance/all").hasAuthority("ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.PUT,    "/maintenance/update/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/maintenance/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET,    "/maintenance/**").hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")

                        // ── Booking Calendar ──────────────────────────────────────
                        .requestMatchers(HttpMethod.GET, "/booking/pg/*/calendar").hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")
                        .requestMatchers(HttpMethod.GET, "/booking/admin/calendar").hasAnyAuthority("ROLE_ADMIN", "ROLE_SUPER_ADMIN")

                        // ── Baaki sab authenticated ───────────────────────────────
                        .anyRequest().authenticated()
                )
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"error\": \"Unauthorized. Please login again.\"}");
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"error\": \"Access denied.\"}");
                        })
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(List.of("*"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}