import React from "react";

const AboutUs = () => {
    return (
        <div style={{ padding: "40px", maxWidth: "800px", margin: "0 auto" }}>
            <h1 style={{ textAlign: "center", marginBottom: "20px" }}>About Us</h1>
            <p style={{ fontSize: "16px", lineHeight: "1.6" }}>
                <strong>Habita</strong> Looking for your home away from home? We get it. The search can be endless.
                That's why we created a simple, tech-enabled platform for both tenants and landlords,
                making PG life a breeze. No more endless paperwork or confusion
                 just transparent and convenient co-living.
            </p>

            <h2 style={{ marginTop: "20px" }}>Our Vision</h2>
            <p style={{ fontSize: "16px", lineHeight: "1.6" }}>
                Imagine a world where affordable, safe,
                and community-driven PG life is accessible to everyone.
                 That's the future we're building..
            </p>

            <h2 style={{ marginTop: "20px" }}>Our Mission</h2>
            <p style={{ fontSize: "16px", lineHeight: "1.6" }}>
                We're on a mission to redefine co-living through tech.
                 By streamlining operations for landlords, we empower you to enjoy a modern,
                 hassle-free PG experience, full of growth and connection.
            </p>

            <h2 style={{ marginTop: "20px" }}>Why Choose Us?</h2>
            <ul style={{ fontSize: "16px", lineHeight: "1.6" }}>
                <li>Easy Online Booking & Payment: Skip the hassle and secure your spot from anywhere</li>
                <li>Verified PG Listings: Your safety is our priority. No more wondering if the pictures match reality.</li>
                <li>24/7 Dedicated Support: Have a question or a concern? We’re always here for you, day or night.</li>
                <li>A Real Community: We’re more than just rooms. Get ready to connect and create lasting friendships.</li>
            </ul>
        </div>
    );
};

export default AboutUs;
