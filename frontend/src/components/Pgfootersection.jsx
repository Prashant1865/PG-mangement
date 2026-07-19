import React from "react";
import { FaLinkedin, FaFacebook, FaInstagram, FaYoutube, FaTwitter } from "react-icons/fa";

const GooglePlayIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" style={{ width: "1.4rem", height: "1.4rem" }}>
    <defs>
      <linearGradient id="gp1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#00C3FF" />
        <stop offset="100%" stopColor="#1A73E8" />
      </linearGradient>
      <linearGradient id="gp2" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFDD00" />
        <stop offset="100%" stopColor="#FF8A00" />
      </linearGradient>
      <linearGradient id="gp3" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#00E571" />
        <stop offset="100%" stopColor="#00C853" />
      </linearGradient>
      <linearGradient id="gp4" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FF4444" />
        <stop offset="100%" stopColor="#C51162" />
      </linearGradient>
    </defs>
    <path fill="url(#gp1)" d="M28 10 L258 256 L28 502 Q0 480 0 256 Q0 32 28 10Z" />
    <path fill="url(#gp2)" d="M28 502 L258 256 L450 370 L370 420 Q200 520 28 502Z" />
    <path fill="url(#gp3)" d="M28 10 Q200-8 370 92 L450 142 L258 256Z" />
    <path fill="url(#gp4)" d="M450 142 L512 178 Q540 220 512 292 L450 370 L258 256Z" />
  </svg>
);

const AppleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 814 1000" style={{ width: "1.4rem", height: "1.4rem", fill: "white" }}>
    <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105-37.5-155.5-127.4C46 790.7 0 663 0 541.8c0-207.4 132.5-317.3 265.5-317.3 73.1 0 132.9 43.5 178 43.5 43.8 0 112.5-46.5 197.5-46.5 31.4 0 113.4 2.9 179.8 56.1zm-190-130.5c34.9-41.2 58.5-98.8 58.5-156.4 0-8.2-.7-16.5-2.2-23.5-55.3 2.1-120.8 36.8-159.8 84.8-30.9 36.9-59.2 94.6-59.2 153 0 9 1.5 18 2.2 20.8 3.5.6 9.2 1.4 14.8 1.4 49.6 0 112.4-32.5 145.7-80.1z" />
  </svg>
);

const Pgfootersection = ({ navigate }) => {
  const linkStyle = {
    color: "rgba(255,255,255,0.6)",
    fontSize: "0.78rem",
    cursor: "pointer",
    textDecoration: "none",
    lineHeight: "1.8",
    display: "block",
    transition: "color 0.2s",
    background: "none",
    border: "none",
    padding: 0,
    textAlign: "left",
    fontFamily: "'Inter', sans-serif",
  };

  const handleHover = (e) => {
    e.currentTarget.style.color = "#FF6B2B";
  };
  const handleLeave = (e) => {
    e.currentTarget.style.color = "rgba(255,255,255,0.6)";
  };

  const LinkBtn = ({ label, page }) => (
    <button
      onClick={() => navigate(page)}
      style={linkStyle}
      onMouseEnter={handleHover}
      onMouseLeave={handleLeave}
    >
      {label}
    </button>
  );

  const sectionHeadStyle = {
    color: "rgba(255,255,255,0.9)",
    fontSize: "0.82rem",
    fontWeight: 700,
    marginBottom: "12px",
    marginTop: 0,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    fontFamily: "'Inter', sans-serif",
  };

  const dividerStyle = {
    borderColor: "rgba(255,255,255,0.08)",
    borderWidth: "1px 0 0 0",
    borderStyle: "solid",
    margin: "20px 0",
  };

  const badgeStyle = {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "#000",
    border: "1px solid rgba(255,255,255,0.2)",
    borderRadius: 8,
    padding: "7px 14px",
    textDecoration: "none",
    color: "#fff",
    fontSize: "0.75rem",
    fontWeight: 600,
  };

  const pgCities = [
    ["PGs near me", "PGs in Pune", "PGs in Delhi", "PGs in Mumbai", "PGs in Bangalore", "PGs in Hyderabad", "PGs in Chennai"],
    ["PGs in Gurgaon", "PGs in Noida", "PGs in Kolkata", "PGs in Ahmedabad", "PGs in Jaipur", "PGs in Coimbatore", "PGs in Chandigarh"],
    ["PGs in Kochi", "PGs in Indore", "PGs in Bhopal", "PGs in Nagpur", "PGs in Surat", "PGs in Patna", "PGs in Lucknow"],
    ["PGs in Mysore", "PGs in Vizag", "PGs in Vadodara", "PGs in Nashik", "PGs in Thiruvananthapuram", "PGs in Dehradun", "PGs in Mangalore"],
    ["PGs in Pondicherry", "PGs in Shimla", "PGs in Jodhpur", "PGs in Udaipur", "PGs in Agra", "PGs in Haridwar", "PGs in Rishikesh"],
    ["PGs in Amritsar", "PGs in Varanasi", "PGs in Madurai", "PGs in Shillong", "PGs in Darjeeling", "PGs in Tirupati", "PGs in Mussoorie"],
  ];

  const navGroups = [
    [
      { label: "Teams / Careers", page: "careers" },
      { label: "Blogs", page: "blog" },
      { label: "Support", page: "support" },
      { label: "Contact Us", page: "contact-us" },
    ],
    [
      { label: "Investor Relations", page: "investor" },
      { label: "About Us", page: "about-us" },
      { label: "AI Features", page: "ai-features" },
    ],
    [
      { label: "Guest Policies", page: "privacy" },
      { label: "Privacy Policy", page: "privacy" },
      { label: "Trust And Safety", page: "terms" },
    ],
    [
      { label: "Cyber Security", page: "cyber" },
      { label: "Terms & Conditions", page: "terms" },
    ],
  ];

  const socialLinks = [
    {
      href: "https://www.facebook.com/share/1E28VXHKzg/?mibextid=wwXIfr",
      icon: <FaFacebook size={18} />,
      hoverColor: "#1877F2",
    },
    {
      href: "https://www.instagram.com/habita2026?igsh=MXI1c2xyOXVrbm12Nw==",
      icon: <FaInstagram size={18} />,
      hoverColor: "#E4405F",
    },
    {
      href: "https://x.com/HabitaPvt",
      icon: <FaTwitter size={18} />,
      hoverColor: "#ffffff",
    },
    {
      href: "https://www.youtube.com/@HABITAPVTLTD",
      icon: <FaYoutube size={18} />,
      hoverColor: "#FF0000",
    },
    {
      href: "https://www.linkedin.com/company/habita-connect-pvt-ltd/",
      icon: <FaLinkedin size={18} />,
      hoverColor: "#0A66C2",
    },
  ];

  return (
    <footer
      style={{
        background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)",
        borderTop: "1px solid rgba(255,255,255,0.08)",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "28px clamp(1rem, 5vw, 2.5rem) 0",
          display: "flex",
          alignItems: "center",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <a href="#" style={badgeStyle}>
          <AppleIcon />
          <div>
            <div style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.6)" }}>Download on the</div>
            <div>App Store</div>
          </div>
        </a>

        <a href="#" style={badgeStyle}>
          <GooglePlayIcon />
          <div>
            <div style={{ fontSize: "0.6rem", color: "rgba(255,255,255,0.6)" }}>Get it on</div>
            <div>Google Play</div>
          </div>
        </a>

        <button
          onClick={() => navigate("register", null, "ADMIN")}
          style={{
            background: "linear-gradient(135deg, #FF6B2B, #ff8c00)",
            border: "none",
            borderRadius: 8,
            padding: "9px 18px",
            color: "#fff",
            fontSize: "0.78rem",
            fontWeight: 700,
            cursor: "pointer",
            letterSpacing: "0.03em",
            fontFamily: "'Inter', sans-serif",
            transition: "opacity 0.2s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
        >
          + List your PG
        </button>
      </div>

      <hr style={{ ...dividerStyle, maxWidth: 1200, margin: "20px auto" }} />

      {/* PG City Grid */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 clamp(1rem, 5vw, 2.5rem)" }}>
        <h4 style={sectionHeadStyle}>🏠 Habita Connect Pvt Ltd</h4>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
            gap: "2px 0",
          }}
        >
          {pgCities.flat().map((city, i) => (
            <button
              key={i}
              onClick={() => navigate(city.toLowerCase().replace(/\s+/g, "-").replace(/pgs-in-/g, "pg-"))}
              style={linkStyle}
              onMouseEnter={handleHover}
              onMouseLeave={handleLeave}
            >
              {city}
            </button>
          ))}
          {["Travel Guide", "All Cities PGs", "Premium PGs", "Co-living Spaces", "PGs for Girls", "PGs for Boys", "PGs near Colleges", "PGs near IT Parks"].map((item, i) => (
            <button
              key={"misc" + i}
              onClick={() => navigate("pg-list")}
              style={linkStyle}
              onMouseEnter={handleHover}
              onMouseLeave={handleLeave}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <hr style={{ ...dividerStyle, maxWidth: 1200, margin: "20px auto" }} />

      {/* Nav Links */}
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "0 clamp(1rem, 5vw, 2.5rem)",
          display: "flex",
          gap: "32px",
          flexWrap: "wrap",
        }}
      >
        {navGroups.map((group, gi) => (
          <div key={gi} style={{ display: "flex", flexDirection: "column" }}>
            {group.map((item) => (
              <LinkBtn key={item.page + item.label} label={item.label} page={item.page} />
            ))}
          </div>
        ))}
      </div>

      <hr style={{ ...dividerStyle, maxWidth: 1200, margin: "20px auto" }} />

      {/* Bottom Bar */}
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "16px clamp(1rem, 5vw, 2.5rem) 28px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          {socialLinks.map((item, i) => (
            <a
              key={i}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "rgba(255,255,255,0.5)", transition: "color 0.2s" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = item.hoverColor)}
              onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(255,255,255,0.5)")}
            >
              {item.icon}
            </a>
          ))}
        </div>

        <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.75rem" }}>
          2025-2026 © Habita Connect Pvt. Ltd. All Rights Reserved
        </span>
      </div>
    </footer>
  );
};

export default Pgfootersection;