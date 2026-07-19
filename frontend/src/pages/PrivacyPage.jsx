import React from "react";

export default function PrivacyPage() {
  return (
    <div style={{ padding: "40px", background: "#f9fafb", minHeight: "100vh" }}>
      <h1 style={{ fontSize: "2rem", color: "#1f2937", marginBottom: "20px" }}>
        Privacy Policy
      </h1>

      <div
        style={{
          background: "#fff",
          padding: "25px",
          borderRadius: "12px",
          boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
        }}
      >
        <p style={{ color: "#6b7280", marginBottom: "12px" }}>
          We value your privacy and ensure that your personal information is
          protected.
        </p>

        <p style={{ color: "#6b7280", marginBottom: "12px" }}>
          Your data is used only for booking, account verification, and service
          improvement.
        </p>

        <p style={{ color: "#6b7280" }}>
          We never share your personal information with unauthorized third
          parties.
        </p>
      </div>
    </div>
  );
}