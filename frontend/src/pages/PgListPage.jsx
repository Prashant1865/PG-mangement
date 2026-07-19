import React from "react";

export default function PgListPage({ city }) {
  const pgs = [
    {
      name: `${city} Comfort PG`,
      price: "₹6500/month",
      location: city,
    },
    {
      name: `${city} Premium Stay`,
      price: "₹8000/month",
      location: city,
    },
    {
      name: `${city} Budget PG`,
      price: "₹5500/month",
      location: city,
    },
  ];

  return (
    <div style={{ padding: "40px", background: "#f9fafb", minHeight: "100vh" }}>
      <h1 style={{ fontSize: "2rem", color: "#1f2937", marginBottom: "20px" }}>
        PGs in {city}
      </h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
          gap: "20px",
        }}
      >
        {pgs.map((pg, index) => (
          <div
            key={index}
            style={{
              background: "#fff",
              padding: "20px",
              borderRadius: "12px",
              boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
            }}
          >
            <h3 style={{ color: "#111827", marginBottom: "10px" }}>
              {pg.name}
            </h3>
            <p style={{ color: "#6b7280", marginBottom: "8px" }}>
              Location: {pg.location}
            </p>
            <p style={{ color: "#ff6b2b", fontWeight: "bold" }}>
              {pg.price}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}