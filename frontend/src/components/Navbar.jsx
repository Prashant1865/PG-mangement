import { useState, useEffect, useRef } from 'react'
import { api } from '../api'

// ═══════════════════════════════════════
// 🌙 DARK MODE HOOK
// ═══════════════════════════════════════
export function useDarkMode() {
    const [dark, setDark] = useState(() => localStorage.getItem('pgDarkMode') === 'true')

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
        localStorage.setItem('pgDarkMode', dark)
    }, [dark])

    return [dark, setDark]
}

// ═══════════════════════════════════════
// 🎯 SPOTLIGHT SEARCH
// ═══════════════════════════════════════
function SpotlightSearch({ onClose, navigate }) {
    const [query, setQuery] = useState('')
    const [results, setResults] = useState([])
    const [pgs, setPgs] = useState([])

    useEffect(() => {
        api.get('/pg').then(d => setPgs(Array.isArray(d) ? d : [])).catch(() => {})
        const handler = (e) => { if (e.key === 'Escape') onClose() }
        window.addEventListener('keydown', handler)
        return () => window.removeEventListener('keydown', handler)
    }, [onClose])

    useEffect(() => {
        if (!query.trim()) { setResults([]); return }
        const q = query.toLowerCase()
        const filtered = pgs.filter(pg =>
            pg.name?.toLowerCase().includes(q) ||
            pg.city?.toLowerCase().includes(q) ||
            pg.category?.name?.toLowerCase().includes(q)
        ).slice(0, 6)
        setResults(filtered)
    }, [query, pgs])

    const quickLinks = [
        { icon: '🏠', label: 'Find PG', page: 'pg-list' },
        { icon: '📋', label: 'My Bookings', page: 'my-bookings' },
        { icon: '🔧', label: 'Maintenance', page: 'my-maintenance' },
        { icon: '🤖', label: 'AI Features', page: 'ai-features' },
        { icon: '🏡', label: 'Home', page: 'home' },
    ]

    const getDummy3DImage = (index) => {
        const colors = ['3D2EAC', '7C5CF6', '10B981', 'F59E0B'];
        return `https://via.placeholder.com/100/${colors[index % colors.length]}/FFFFFF?text=3D+Room+${index + 1}`;
    };

    return (
        <div className="spotlight-overlay" onClick={onClose}>
            <div className="spotlight-box" onClick={e => e.stopPropagation()}>
                <div style={{ padding: '0.75rem 1.25rem 0', display: 'flex', alignItems: 'center' }}>
                    <button onClick={onClose} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#F3F0FF', border: '1.5px solid #DDD6FE', borderRadius: 50, padding: '5px 14px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700, color: 'var(--purple)', fontFamily: 'var(--font-body)', transition: 'all 0.15s' }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'var(--grad-indigo)'; e.currentTarget.style.color = 'white'; e.currentTarget.style.borderColor = 'transparent' }}
                            onMouseLeave={e => { e.currentTarget.style.background = '#F3F0FF'; e.currentTarget.style.color = 'var(--purple)'; e.currentTarget.style.borderColor = '#DDD6FE' }}
                    >
                        ← Back
                    </button>
                </div>

                <div className="spotlight-input-wrap">
                    <span style={{ fontSize: '1.2rem' }}>🔍</span>
                    <input
                        className="spotlight-input"
                        placeholder="Search PGs, cities, features..."
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        autoFocus
                    />
                    {query && <button onClick={() => setQuery('')} style={{ background: '#F3F0FF', border: 'none', borderRadius: 6, padding: '2px 8px', cursor: 'pointer', fontSize: '0.8rem', color: 'var(--purple)', marginRight: '8px' }}>Clear</button>}

                    <kbd
                        onClick={onClose}
                        style={{
                            background: '#F3F0FF',
                            border: '1px solid #DDD6FE',
                            borderRadius: 6,
                            padding: '2px 8px',
                            fontSize: '0.75rem',
                            color: 'var(--purple)',
                            fontFamily: 'monospace',
                            cursor: 'pointer',
                            fontWeight: 'bold',
                            boxShadow: '0 2px 0 #DDD6FE'
                        }}
                    >
                        BACK
                    </kbd>
                </div>

                <div className="spotlight-results">
                    {results.length > 0 ? (
                        <>
                            <div style={{ padding: '0.5rem 1.25rem', fontSize: '0.72rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase' }}>PG Listings</div>
                            {results.map((pg, idx) => (
                                <div key={pg.id} className="spotlight-result-item" onClick={() => { navigate('pg-detail', pg.id); onClose() }}>
                                    <div style={{ width: 48, height: 48, borderRadius: 12, overflow: 'hidden', border: '2px solid #E0D9FF', flexShrink: 0 }}>
                                        <img src={getDummy3DImage(idx)} alt="3D View" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    </div>
                                    <div style={{ flex: 1, marginLeft: 12 }}>
                                        <div style={{ fontWeight: 700, color: 'var(--deep)', fontSize: '0.9rem' }}>{pg.name}</div>
                                        <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>📍 {pg.city} · ₹{pg.price?.toLocaleString()}/mo</div>
                                    </div>
                                </div>
                            ))}
                        </>
                    ) : (
                        <>
                            <div style={{ padding: '0.5rem 1.25rem', fontSize: '0.72rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase' }}>Quick Links</div>
                            {quickLinks.map(link => (
                                <div key={link.page} className="spotlight-result-item" onClick={() => { navigate(link.page); onClose() }}>
                                    <div style={{ width: 36, height: 36, borderRadius: 10, background: '#F3F0FF', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{link.icon}</div>
                                    <div style={{ fontWeight: 600, color: 'var(--deep)' }}>{link.label}</div>
                                </div>
                            ))}
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

// 📊 ACTIVITY FEED & ⬆️ SCROLL TO TOP
export function ActivityFeed() { return null; }
export function ScrollToTop() { return null; }

// 🧭 MAIN NAVBAR
export default function Navbar({ user, onLogout, navigate, currentPage }) {
    const [open, setOpen] = useState(false)
    const [showSpotlight, setShowSpotlight] = useState(false)
    const [dark, setDark] = useDarkMode()

    const isAdmin = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_SUPER_ADMIN'
    const isSuperAdmin = user?.role === 'ROLE_SUPER_ADMIN'
    const close = () => setOpen(false)

    return (
        <>
            <nav className="navbar">
                {/* Navbar Brand */}
                <div className="navbar-brand"
                     onClick={() => { navigate('home'); close() }}
                     style={{ display: 'flex', alignItems: 'center', gap: '15px', cursor: 'pointer' }}>

                    <div style={{
                        width: '50px', height: '50px',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        flexShrink: 0,
                        border: '2px solid rgba(61,10,107,0.15)',
                        background: 'white',
                        boxShadow: '0 2px 12px rgba(61,10,107,0.18)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}>
                        <img
                            src="/habita-logo.jpeg"
                            alt="Habita Logo"
                            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                        />
                    </div>

                    <span style={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 900,
                        fontSize: '2.4rem',
                        letterSpacing: '1px',
                        color: '#3D0A6B',
                        lineHeight: 1
                    }}>
                    </span>
                </div>

                {/* Desktop Nav */}
                <div className="navbar-desktop">
                    <button className={`nav-btn ${currentPage === 'home' ? 'active' : ''}`} onClick={() => navigate('home')}>Home</button>
                    {!isAdmin && <button className={`nav-btn ${currentPage === 'pg-list' ? 'active' : ''}`} onClick={() => navigate('pg-list')}>Find PG</button>}

                    {/* ✅ ADDED: Contact Us button */}
                    <button className={`nav-btn ${currentPage === 'contact-us' ? 'active' : ''}`} onClick={() => navigate('contact-us')}>Contact Us</button>

                    <button onClick={() => setShowSpotlight(true)} className="nav-search-trigger" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 16px', border: '1.5px solid #E0D9FF', borderRadius: 12, background: '#F8F6FF', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600 }}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                        Search
                    </button>

                    <button className={`dark-toggle ${dark ? 'dark' : ''}`} onClick={() => setDark(!dark)}>
                        <div className="dark-toggle-thumb">{dark ? '🌙' : '☀️'}</div>
                    </button>

                    {user ? (
                        <>
                            {isAdmin && <button className="nav-btn" onClick={() => navigate('admin')} style={{ background: isSuperAdmin ? '#FFFBEB' : '#F3F0FF' }}>Dashboard</button>}
                            <div className="nav-user" onClick={() => navigate('profile')}>
                                <div className="nav-avatar" style={{ background: 'var(--grad-purple)' }}>{user.name?.[0]?.toUpperCase()}</div>
                                <span>{user.name}</span>
                            </div>
                            <button className="nav-logout" onClick={onLogout}>Logout</button>
                        </>
                    ) : (
                        <>
                            <button className="nav-login" onClick={() => navigate('login')}>Login</button>
                            <button className="nav-register" onClick={() => navigate('register')}>Register</button>
                        </>
                    )}
                </div>

                <button className="hamburger" onClick={() => setOpen(!open)}>
                    <span /><span /><span />
                </button>
            </nav>

            {open && <div className="mobile-menu-overlay" onClick={close} />}
            <div className={`mobile-menu ${open ? 'open' : ''}`}>
                <button className="mobile-nav-item" onClick={() => { navigate('home'); close() }}>🏡 Home</button>
                <button className="mobile-nav-item" onClick={() => { setShowSpotlight(true); close() }}>🔍 Search</button>

                {/* ✅ ADDED: Contact Us in mobile menu */}
                <button className="mobile-nav-item" onClick={() => { navigate('contact-us'); close() }}>📞 Contact Us</button>

                {user ? (
                    <>
                        {isAdmin && (
                            <button className="mobile-nav-item" onClick={() => { navigate('admin'); close() }}>📊 Dashboard</button>
                        )}
                        <button className="mobile-nav-item" onClick={() => { navigate('profile'); close() }}>👤 Profile</button>
                        <button
                            className="mobile-nav-item"
                            onClick={() => { onLogout(); close() }}
                            style={{ color: '#E11D48' }}
                        >
                            🚪 Logout
                        </button>
                    </>
                ) : (
                    <>
                        <button className="mobile-nav-item" onClick={() => { navigate('login'); close() }}>🔐 Login</button>
                        <button className="mobile-nav-item" onClick={() => { navigate('register'); close() }}>📝 Register</button>
                    </>
                )}
            </div>

            {showSpotlight && <SpotlightSearch onClose={() => setShowSpotlight(false)} navigate={navigate} />}
            <ScrollToTop />
        </>
    )
}