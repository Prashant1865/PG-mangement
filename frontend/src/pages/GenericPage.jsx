import React from "react";

export default function GenericPage({ title }) {
  return (
    <div style={{ padding: "40px", background: "#f9fafb", minHeight: "100vh" }}>
      <h1 style={{ fontSize: "2rem", color: "#1f2937", marginBottom: "20px" }}>
        {title}
      </h1>

      <div
        style={{
          background: "#fff",
          padding: "25px",
          borderRadius: "12px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
        }}
      >
        <p style={{ color: "#6b7280" }}>
          This section contains information about {title}. More content will be
          added soon.
        </p>
      </div>
    </div>
  );
}