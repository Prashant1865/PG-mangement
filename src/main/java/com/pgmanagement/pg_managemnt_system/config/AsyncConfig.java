package com.pgmanagement.pg_managemnt_system.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;

/**
 * Async configuration — email sending ko background thread mein karta hai
 * Booking aur OTP turant respond karte hain, email background mein jaati hai
 */
@Configuration
@EnableAsync
public class AsyncConfig {

    @Bean(name = "emailTaskExecutor")
    public Executor emailTaskExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(2);       // 2 threads always ready
        executor.setMaxPoolSize(5);        // max 5 concurrent emails
        executor.setQueueCapacity(50);     // 50 emails queue ho sakte hain
        executor.setThreadNamePrefix("EmailThread-");
        executor.initialize();
        return executor;
    }
}