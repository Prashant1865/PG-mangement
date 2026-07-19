package com.pgmanagement.pg_managemnt_system.domain;

public enum MaintenanceStatus {
    OPEN,           // Tenant ne raise kiya, koi action nahi
    IN_PROGRESS,    // Admin ne assign kiya / kaam chal raha hai
    FIXED,          // Kaam complete ho gaya
    CLOSED          // Admin ne officially close kiya
}