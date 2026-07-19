import { useState } from 'react';
import emailjs from '@emailjs/browser';

const EMAILJS_SERVICE_ID = 'service123';
const EMAILJS_TEMPLATE_ID = 'template123';
const EMAILJS_PUBLIC_KEY = '_L_zi09BYAAlFL_s1';

export default function ContactUs() {
    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        whatsapp: '',
        projectBrief: '',
    });
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await emailjs.send(
                EMAILJS_SERVICE_ID,
                EMAILJS_TEMPLATE_ID,
                {
                    name: form.name,
                    email: form.email,
                    title: 'New Enquiry from Website',
                    time: new Date().toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                    }),
                    message: `📞 Phone: ${form.phone}\n💬 WhatsApp: ${form.whatsapp || 'Not provided'}\n\n📝 Project Brief:\n${form.projectBrief}`,
                },
                EMAILJS_PUBLIC_KEY
            );
            setSubmitted(true);
        } catch (error) {
            console.error('EmailJS Error:', error);
            alert('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #0d1b3e 0%, #1a1a2e 50%, #16213e 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '40px clamp(1rem, 5vw, 2.5rem)',
            fontFamily: "'Inter', sans-serif",
        }}>
            <div style={{
                width: '100%',
                maxWidth: 1100,
                display: 'grid',
                gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)',
                gap: 32,
                alignItems: 'start',
            }}
                className="contact-grid"
            >
                {/* LEFT: Form */}
                <div style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 20,
                    padding: 'clamp(24px, 4vw, 40px)',
                    backdropFilter: 'blur(12px)',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                        <div style={{
                            width: 44, height: 44, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #3D0A6B, #7C5CF6)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 20, flexShrink: 0,
                        }}>✉️</div>
                        <div>
                            <h1 style={{ margin: 0, fontSize: 'clamp(1.4rem, 3vw, 1.9rem)', fontWeight: 800, color: '#fff', lineHeight: 1.2 }}>
                                Contact Us
                            </h1>
                            <p style={{ margin: 0, fontSize: '0.82rem', color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>
                                We'll get back to you within 24 hours
                            </p>
                        </div>
                    </div>

                    {submitted ? (
                        <div style={{
                            marginTop: 32, padding: 32, borderRadius: 14,
                            background: 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(16,185,129,0.05))',
                            border: '1px solid rgba(16,185,129,0.3)',
                            textAlign: 'center',
                        }}>
                            <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
                            <h3 style={{ color: '#10B981', margin: '0 0 8px', fontSize: '1.2rem' }}>Message Sent!</h3>
                            <p style={{ color: 'rgba(255,255,255,0.6)', margin: 0, fontSize: '0.88rem' }}>
                                Thank you for reaching out. Our team will contact you shortly.
                            </p>
                            <button
                                onClick={() => { setSubmitted(false); setForm({ name: '', email: '', phone: '', whatsapp: '', projectBrief: '' }); }}
                                style={{
                                    marginTop: 20, padding: '9px 24px', borderRadius: 10,
                                    background: 'linear-gradient(135deg, #3D0A6B, #7C5CF6)',
                                    border: 'none', color: '#fff', fontWeight: 700,
                                    fontSize: '0.85rem', cursor: 'pointer',
                                }}
                            >
                                Send Another
                            </button>
                        </div>
                    ) : (
                        <div style={{ marginTop: 28 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                                <div>
                                    <label style={labelStyle}>Your Name *</label>
                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Enter your full name"
                                        style={inputStyle}
                                        onFocus={e => e.target.style.borderColor = '#7C5CF6'}
                                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}>Email Address *</label>
                                    <input
                                        name="email"
                                        type="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="your@email.com"
                                        style={inputStyle}
                                        onFocus={e => e.target.style.borderColor = '#7C5CF6'}
                                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                                <div>
                                    <label style={labelStyle}>📞 Phone Number *</label>
                                    <input
                                        name="phone"
                                        type="tel"
                                        value={form.phone}
                                        onChange={handleChange}
                                        placeholder="+91 98765 43210"
                                        style={inputStyle}
                                        onFocus={e => e.target.style.borderColor = '#7C5CF6'}
                                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                                    />
                                </div>
                                <div>
                                    <label style={labelStyle}>💬 WhatsApp Number</label>
                                    <input
                                        name="whatsapp"
                                        type="tel"
                                        value={form.whatsapp}
                                        onChange={handleChange}
                                        placeholder="Same as phone or different"
                                        style={inputStyle}
                                        onFocus={e => e.target.style.borderColor = '#25D366'}
                                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: 24 }}>
                                <label style={labelStyle}>Project Brief *</label>
                                <textarea
                                    name="projectBrief"
                                    value={form.projectBrief}
                                    onChange={handleChange}
                                    placeholder="Tell us about your PG, requirements, or any queries you have..."
                                    rows={5}
                                    style={{ ...inputStyle, resize: 'vertical', minHeight: 120 }}
                                    onFocus={e => e.target.style.borderColor = '#7C5CF6'}
                                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.15)'}
                                />
                            </div>

                            <button
                                onClick={handleSubmit}
                                disabled={loading || !form.name || !form.email || !form.phone || !form.projectBrief}
                                style={{
                                    width: '100%',
                                    padding: '14px',
                                    borderRadius: 12,
                                    background: loading
                                        ? 'rgba(124,92,246,0.5)'
                                        : 'linear-gradient(135deg, #3D0A6B 0%, #7C5CF6 100%)',
                                    border: 'none',
                                    color: '#fff',
                                    fontSize: '1rem',
                                    fontWeight: 700,
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    letterSpacing: '0.03em',
                                    transition: 'all 0.2s',
                                    opacity: (!form.name || !form.email || !form.phone || !form.projectBrief) ? 0.6 : 1,
                                }}
                            >
                                {loading ? '⏳ Sending...' : '🚀 SUBMIT'}
                            </button>
                            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', marginTop: 10 }}>
                                You will receive a response within 24 hrs
                            </p>
                        </div>
                    )}
                </div>

                {/* RIGHT: Let's Connect */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: 20,
                        padding: 'clamp(20px, 3vw, 32px)',
                        backdropFilter: 'blur(12px)',
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                            <div style={{
                                width: 40, height: 40, borderRadius: '50%',
                                background: 'linear-gradient(135deg, #F59E0B, #FF6B2B)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
                            }}>❓</div>
                            <h2 style={{ margin: 0, color: '#fff', fontSize: '1.2rem', fontWeight: 800 }}>
                                LET'S CONNECT
                            </h2>
                        </div>

                        {[
                            { icon: '✉️', title: 'Email Us', value: 'habitapvtltd@gmail.com', link: 'mailto:habitapvtltd@gmail.com', color: '#7C5CF6' },
                            { icon: '💬', title: 'Say Hello', value: 'WhatsApp Now', link: 'https://wa.me/7573927338', color: '#25D366' },
                            { icon: '📞', title: 'Call us toll free', value: '7758927338', link: 'tel:7758927338', color: '#3B82F6' },
                        ].map((item, i) => (
                            <a
                                key={i}
                                href={item.link}
                                target={item.link.startsWith('http') ? '_blank' : undefined}
                                rel="noopener noreferrer"
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 14,
                                    padding: '14px 16px', borderRadius: 12,
                                    background: 'rgba(255,255,255,0.04)',
                                    border: '1px solid rgba(255,255,255,0.08)',
                                    textDecoration: 'none', marginBottom: 10,
                                    transition: 'all 0.2s', cursor: 'pointer',
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.09)';
                                    e.currentTarget.style.borderColor = item.color + '55';
                                    e.currentTarget.style.transform = 'translateX(4px)';
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                                    e.currentTarget.style.transform = 'translateX(0)';
                                }}
                            >
                                <div style={{
                                    width: 42, height: 42, borderRadius: '50%',
                                    background: item.color + '22',
                                    border: `2px solid ${item.color}44`,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: 18, flexShrink: 0,
                                }}>
                                    {item.icon}
                                </div>
                                <div>
                                    <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        {item.title}
                                    </div>
                                    <div style={{ color: item.color, fontSize: '0.9rem', fontWeight: 700, marginTop: 2 }}>
                                        {item.value}
                                    </div>
                                </div>
                            </a>
                        ))}
                    </div>

                    {/* Office Hours */}
                    <div style={{
                        background: 'linear-gradient(135deg, rgba(61,10,107,0.3), rgba(124,92,246,0.15))',
                        border: '1px solid rgba(124,92,246,0.25)',
                        borderRadius: 16, padding: '20px 24px',
                    }}>
                        <h4 style={{ margin: '0 0 12px', color: '#fff', fontSize: '0.9rem', fontWeight: 700 }}>
                            🕐 Office Hours
                        </h4>
                        {[
                            { day: 'Mon – Fri', time: '11:00 AM – 7:00 PM' },
                            { day: ' Saturday & Sunday', time: 'Closed' },
                        ].map((row, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                                <span style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.8rem' }}>{row.day}</span>
                                <span style={{ color: row.day === 'Sunday' ? '#EF4444' : '#10B981', fontSize: '0.8rem', fontWeight: 600 }}>{row.time}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <style>{`
                @media (max-width: 768px) {
                    .contact-grid { grid-template-columns: 1fr !important; }
                }
            `}</style>
        </div>
    );
}

const labelStyle = {
    display: 'block',
    color: 'rgba(255,255,255,0.7)',
    fontSize: '0.78rem',
    fontWeight: 600,
    marginBottom: 6,
    letterSpacing: '0.03em',
};

const inputStyle = {
    width: '100%',
    padding: '11px 14px',
    borderRadius: 10,
    background: 'rgba(255,255,255,0.07)',
    border: '1.5px solid rgba(255,255,255,0.15)',
    color: '#fff',
    fontSize: '0.88rem',
    fontFamily: "'Inter', sans-serif",
    outline: 'none',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box',
};