# 🏠 PG Management System

A full-stack PG (Paying Guest) management platform built with **Spring Boot + React**.

---

## ⚡ Quick Setup (Laptop pe run karne ke liye)

### Prerequisites
- Java 17+
- MySQL 8+
- Node.js 18+
- (Optional) Redis — app Redis ke bina bhi chalegi

### Step 1 — MySQL Setup
```sql
-- MySQL mein yeh run karo:
CREATE DATABASE IF NOT EXISTS pg_db 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;
```

### Step 2 — application.yaml mein password change karo (if needed)
File: `src/main/resources/application.yaml`
```yaml
spring:
  datasource:
    username: root
    password: YOUR_MYSQL_PASSWORD   # <-- apna password yahan
```

### Step 3 — Backend Start
```bash
# Project root se:
./mvnw spring-boot:run

# Windows pe:
mvnw.cmd spring-boot:run
```
Backend: http://localhost:8080

### Step 4 — Frontend Start
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

---

## 🔑 Demo Credentials
| Role       | Email           | Password |
|------------|-----------------|----------|
| User       | user@pg.com     | password |
| Admin      | admin@pg.com    | password |
| SuperAdmin | (DataInitializer mein set hoga) | password |

---

## 🐛 Fixed Issues
1. ✅ MySQL `Public Key Retrieval` error — URL mein `allowPublicKeyRetrieval=true` add kiya
2. ✅ Redis optional — Redis nahi hai toh in-memory cache use hoga, app crash nahi karegi
3. ✅ pom.xml `<n>` tag fix kiya
4. ✅ vite.config.js — `terser` dependency remove ki (wasn't installed)
5. ✅ Beautiful new UI with DM Sans + Space Grotesk + Syne fonts

---

## 📁 Project Structure
```
PG-Management/
├── src/main/java/          # Spring Boot backend
│   └── com/pgmanagement/
│       ├── config/         # Redis, CORS, DataInitializer
│       ├── controller/     # REST APIs
│       ├── entities/       # JPA Entities
│       ├── service/        # Business logic
│       └── security/       # JWT Auth
├── frontend/               # React + Vite frontend
│   └── src/
│       ├── pages/          # All page components
│       ├── components/     # Navbar etc.
│       └── api/            # API utility
└── pom.xml                 # Maven dependencies
```
