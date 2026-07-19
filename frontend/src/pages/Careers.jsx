import React, { useState } from "react";

const openings = [
    {
        title: "React Frontend Developer",
        type: "Full-time",
        location: "Remote / Pune",
        description: "React.js aur Tailwind CSS mein experience chahiye. PG management platform ke features build karne honge.",
        skills: ["React", "JavaScript", "CSS", "REST APIs"],
    },
    {
        title: "Backend Developer (Java/Spring Boot)",
        type: "Full-time",
        location: "Pune",
        description: "Spring Boot aur MySQL ka use karke secure APIs develop karni hongi.",
        skills: ["Java", "Spring Boot", "MySQL", "REST"],
    },
    {
        title: "Digital Marketing Executive",
        type: "Full-time",
        location: "Remote",
        description: "Social media, SEO aur paid campaigns manage karne honge.",
        skills: ["SEO", "Google Ads", "Social Media", "Content Writing"],
    },
    {
        title: "Customer Support Executive",
        type: "Part-time / Internship",
        location: "Remote",
        description: "Tenants aur landlords ke queries handle karni hongi. Hindi + English communication.",
        skills: ["Communication", "Problem Solving", "CRM Tools"],
    },
];

const Careers = () => {
    const [applied, setApplied] = useState(null);

    return (
        <div style={{ padding: "40px 20px", maxWidth: "860px", margin: "0 auto" }}>
            <h1 style={{ textAlign: "center", fontSize: "2rem", color: "#1e293b", marginBottom: "8px" }}>
                Careers at Habita
            </h1>
            <p style={{ textAlign: "center", color: "#6b7280", fontSize: "16px", marginBottom: "40px" }}>
                Hamare growing team ka hissa bano aur PG living revolution mein contribute karo! 🚀
            </p>

            {/* Why Join Us */}
            <div style={{
                backgroundColor: "#eff6ff",
                border: "1px solid #bfdbfe",
                borderRadius: "12px",
                padding: "24px",
                marginBottom: "36px",
            }}>
                <h2 style={{ color: "#1d4ed8", marginBottom: "12px" }}>Why Join Habita?</h2>
                <ul style={{ color: "#374151", fontSize: "15px", lineHeight: "2", paddingLeft: "20px" }}>
                    <li>🌱 Fast-growing startup — seedha impact dekhoge</li>
                    <li>🏠 Remote-first culture</li>
                    <li>📈 Learning & growth ke ample opportunities</li>
                    <li>🎉 Friendly, collaborative team environment</li>
                    <li>💰 Competitive compensation + equity options</li>
                </ul>
            </div>

            {/* Job Openings */}
            <h2 style={{ color: "#1e293b", marginBottom: "20px" }}>Current Openings</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                {openings.map((job, idx) => (
                    <div key={idx} style={{
                        backgroundColor: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "12px",
                        padding: "24px",
                        boxShadow: "0 2px 6px rgba(0,0,0,0.05)",
                    }}>
                        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
                            <div>
                                <h3 style={{ margin: "0 0 4px", color: "#1e293b", fontSize: "17px" }}>{job.title}</h3>
                                <span style={{ fontSize: "13px", color: "#6b7280" }}>
                                    📍 {job.location} &nbsp;|&nbsp; ⏱ {job.type}
                                </span>
                            </div>
                            <button
                                onClick={() => setApplied(idx)}
                                style={{
                                    backgroundColor: applied === idx ? "#16a34a" : "#2563eb",
                                    color: "#fff",
                                    border: "none",
                                    borderRadius: "8px",
                                    padding: "8px 20px",
                                    cursor: "pointer",
                                    fontSize: "14px",
                                    fontWeight: "600",
                                    transition: "background-color 0.2s",
                                }}
                            >
                                {applied === idx ? "✓ Applied!" : "Apply Now"}
                            </button>
                        </div>
                        <p style={{ color: "#4b5563", fontSize: "14px", margin: "12px 0 10px", lineHeight: "1.6" }}>
                            {job.description}
                        </p>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                            {job.skills.map((skill, si) => (
                                <span key={si} style={{
                                    backgroundColor: "#f1f5f9",
                                    color: "#475569",
                                    padding: "3px 10px",
                                    borderRadius: "20px",
                                    fontSize: "12px",
                                    fontWeight: "500",
                                }}>
                                    {skill}
                                </span>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <p style={{ textAlign: "center", marginTop: "32px", color: "#6b7280", fontSize: "14px" }}>
                Koi specific role nahi mila? Resume bhejo:{" "}
                <a href="mailto:careers@habita.in" style={{ color: "#2563eb" }}>careers@habita.in</a>
            </p>
        </div>
    );
};

export default Careers;