import React from "react";

export default function BlogPage() {
  const blogs = [
    {
      title: "How to Find the Best PG Near Your Workplace",
      description:
        "Discover the smartest ways to choose a PG accommodation near your office with affordable rent and good facilities.",
    },
    {
      title: "Top 5 Amenities Every PG Should Have",
      description:
        "Before booking a PG, make sure it offers essential amenities like Wi-Fi, food, security, and hygiene.",
    },
    {
      title: "Why Habita is the Best Platform for PG Booking",
      description:
        "Habita makes PG booking simple, secure, and fast by connecting tenants directly with trusted PG owners.",
    },
  ];

  return (
    <div
      style={{
        padding: "40px",
        background: "#f9fafb",
        minHeight: "100vh",
      }}
    >
      <h1
        style={{
          fontSize: "2rem",
          color: "#1f2937",
          marginBottom: "10px",
        }}
      >
        Official Habita Blog
      </h1>

      <p
        style={{
          color: "#6b7280",
          marginBottom: "30px",
          fontSize: "1rem",
        }}
      >
        Stay updated with the latest PG trends, accommodation tips, and smart
        living guides from Habita.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px",
        }}
      >
        {blogs.map((blog, index) => (
          <div
            key={index}
            style={{
              background: "#ffffff",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
              transition: "0.3s",
            }}
          >
            <h3
              style={{
                color: "#111827",
                marginBottom: "10px",
              }}
            >
              {blog.title}
            </h3>

            <p
              style={{
                color: "#6b7280",
                marginBottom: "15px",
                fontSize: "0.95rem",
              }}
            >
              {blog.description}
            </p>

            <button
              style={{
                background: "#ff6b2b",
                color: "#fff",
                border: "none",
                padding: "10px 16px",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "600",
              }}
            >
              Read More
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}