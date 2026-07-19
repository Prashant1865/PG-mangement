import React from "react";

export default function TermsPage() {
  const terms = [
    "Users must provide accurate booking details.",
    "Payments must be completed through authorized channels.",
    "Habita reserves the right to suspend suspicious accounts.",
    "PG owners are responsible for property details and services."
  ];

  return (
    <div style={{ padding: "40px", background: "#f9fafb", minHeight: "100vh" }}>
      <h1 style={{ fontSize: "2rem", color: "#1f2937", marginBottom: "20px" }}>
        Terms & Conditions
      </h1>

      <div
        style={{
          background: "#fff",
          padding: "25px",
          borderRadius: "12px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
        }}
      >
        {terms.map((term, index) => (
          <p key={index} style={{ color: "#6b7280", marginBottom: "12px" }}>
            {index + 1}. {term}
          </p>
        ))}
      </div>
    </div>
  );
}