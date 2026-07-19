import React from "react";

const teamMembers = [
    {
        name: "Rahul Sharma",
        role: "Founder & CEO",
        description: "PG industry mein 8 saal ka experience. Habita ka vision create kiya.",
        emoji: "👨‍💼",
    },
    {
        name: "Priya Patel",
        role: "Co-Founder & CTO",
        description: "Full-stack developer aur product architect. Technology team lead karti hain.",
        emoji: "👩‍💻",
    },
    {
        name: "Ankit Verma",
        role: "Head of Operations",
        description: "PG onboarding aur tenant management sambhalte hain.",
        emoji: "👨‍🔧",
    },
    {
        name: "Sneha Joshi",
        role: "Marketing Lead",
        description: "Brand building aur growth marketing mein expert.",
        emoji: "👩‍🎨",
    },
    {
        name: "Karan Mehta",
        role: "Customer Support Head",
        description: "24/7 tenant aur landlord support ensure karte hain.",
        emoji: "🎧",
    },
    {
        name: "Divya Singh",
        role: "UI/UX Designer",
        description: "User experience ko simple aur beautiful banati hain.",
        emoji: "🎨",
    },
];

const Teams = () => {
    return (
        <div style={{ padding: "40px 20px", maxWidth: "900px", margin: "0 auto" }}>
            <h1 style={{ textAlign: "center", marginBottom: "8px", fontSize: "2rem", color: "#1e293b" }}>
                Our Team
            </h1>
            <p style={{ textAlign: "center", color: "#6b7280", marginBottom: "40px", fontSize: "16px" }}>
                Habita ke peeche yeh passionate log hain jo PG living ko better banana chahte hain.
            </p>

            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                gap: "24px",
            }}>
                {teamMembers.map((member, idx) => (
                    <div key={idx} style={{
                        backgroundColor: "#fff",
                        border: "1px solid #e5e7eb",
                        borderRadius: "12px",
                        padding: "24px",
                        textAlign: "center",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                    }}>
                        <div style={{ fontSize: "48px", marginBottom: "12px" }}>{member.emoji}</div>
                        <h3 style={{ margin: "0 0 4px", color: "#1e293b", fontSize: "17px" }}>{member.name}</h3>
                        <p style={{ color: "#2563eb", fontWeight: "600", fontSize: "13px", margin: "0 0 10px" }}>
                            {member.role}
                        </p>
                        <p style={{ color: "#6b7280", fontSize: "14px", lineHeight: "1.5", margin: 0 }}>
                            {member.description}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Teams;