import { useState, useEffect } from 'react'
import { api } from '../api'

const STATUS_CONFIG = {
    CONFIRMED: { badge:'badge-success', color:'#059669', bg:'#ECFDF5', label:'✅ Confirmed' },
    PENDING:   { badge:'badge-warning', color:'#D97706', bg:'#FFFBEB', label:'⏳ Pending' },
    CANCELLED: { badge:'badge-danger',  color:'#E11D48', bg:'#FFF1F2', label:'❌ Cancelled' },
    COMPLETED: { badge:'badge-info',    color:'#2563EB', bg:'#EFF6FF', label:'🏁 Completed' },
}

export default function MyBookings({ user, navigate }) {
    const [bookings, setBookings] = useState([])
    const [loading, setLoading] = useState(true)
    const [cancelling, setCancelling] = useState(null)
    const [copiedId, setCopiedId] = useState(null)
    const [searchId, setSearchId] = useState('')
    const [searchResult, setSearchResult] = useState(null)
    const [searchError, setSearchError] = useState('')
    const [searching, setSearching] = useState(false)

    const fetchBookings = () => {
        if (!user?.id) { setLoading(false); return }
        api.get('/booking/user/' + user.id)
            .then(data => setBookings(Array.isArray(data) ? data : []))
            .catch(console.error)
            .finally(() => setLoading(false))
    }

    useEffect(() => { fetchBookings() }, [user])

    const handleCancel = async (id) => {
        if (!confirm('Cancel this booking?')) return
        setCancelling(id)
        try { await api.put('/booking/cancel/' + id); fetchBookings() }
        catch { alert('Failed to cancel.') }
        finally { setCancelling(null) }
    }

    const handleCopy = (id) => {
        navigator.clipboard.writeText(String(id))
        setCopiedId(id); setTimeout(() => setCopiedId(null), 2000)
    }

    const handleSearch = async () => {
        if (!searchId.trim()) { setSearchError('Please enter your Booking ID'); return }
        setSearching(true); setSearchResult(null); setSearchError('')
        try { setSearchResult(await api.get('/booking/search/' + searchId.trim())) }
        catch { setSearchError('❌ No booking found for ID: #' + searchId) }
        finally { setSearching(false) }
    }

    if (!user) return (
        <div className="empty-state" style={{ paddingTop:'6rem' }}>
            <span className="emoji">🔐</span>
            <h3>Please Login</h3>
            <p style={{ marginBottom:'1.5rem' }}>Login to view your bookings.</p>
            <button className="btn btn-primary" onClick={() => navigate('login')}>Login Now</button>
        </div>
    )

    return (
        <div className="page">
            {/* Header */}
            <div style={{ marginBottom:'1.5rem' }}>
                <div style={{ display:'inline-block', background:'var(--grad-green)', borderRadius:50, padding:'0.25rem 1rem', marginBottom:'0.6rem', color:'white', fontSize:'0.75rem', fontWeight:800, letterSpacing:'1px' }}>MY ACCOUNT</div>
                <h1 style={{ fontSize:'clamp(1.5rem,4vw,2rem)', color:'var(--deep)', fontFamily:'Poppins,sans-serif', marginBottom:'0.3rem' }}>My Bookings</h1>
                <p style={{ color:'var(--muted)' }}>Manage and track all your PG bookings</p>
            </div>

            {/* Search by ID */}
            <div style={{ background:'white', borderRadius:'var(--radius)', padding:'1.25rem 1.5rem', marginBottom:'1.5rem', border:'2px solid #DDD6FE', boxShadow:'var(--shadow)' }}>
                <div style={{ fontSize:'0.82rem', fontWeight:800, color:'var(--purple)', marginBottom:'0.75rem' }}>🔍 Search by Booking ID</div>
                <div style={{ display:'flex', gap:'0.75rem', flexWrap:'wrap' }}>
                    <input
                        type="number"
                        placeholder="Enter Booking ID..."
                        value={searchId}
                        onChange={e => { setSearchId(e.target.value); setSearchError(''); setSearchResult(null) }}
                        onKeyDown={e => e.key === 'Enter' && handleSearch()}
                        className="form-input"
                        style={{ flex:1, minWidth:160 }}
                    />
                    <button className="btn btn-ghost btn-sm" onClick={handleSearch} disabled={searching}>
                        {searching ? 'Searching...' : 'Search'}
                    </button>
                    {(searchResult || searchError) && (
                        <button
                            className="btn btn-sm"
                            style={{ background:'#F3F0FF', color:'var(--purple)', border:'2px solid #DDD6FE' }}
                            onClick={() => { setSearchResult(null); setSearchError(''); setSearchId('') }}
                        >
                            Clear
                        </button>
                    )}
                </div>
                {searchError && (
                    <div style={{ marginTop:'0.75rem', padding:'0.6rem 1rem', background:'#FFF1F2', borderRadius:8, color:'#9F1239', fontSize:'0.85rem', fontWeight:600 }}>
                        {searchError}
                    </div>
                )}
                {searchResult && (
                    <div style={{ marginTop:'1rem' }}>
                        <BookingCard booking={searchResult} onCancel={handleCancel} cancelling={cancelling} onCopy={handleCopy} copiedId={copiedId} navigate={navigate} highlight />
                    </div>
                )}
            </div>

            {loading ? (
                <div className="loading-state"><div className="spinner" /> Loading bookings...</div>
            ) : bookings.length === 0 ? (
                <div className="empty-state">
                    <span className="emoji">📋</span>
                    <h3>No Bookings Yet</h3>
                    <p style={{ marginBottom:'1.5rem' }}>Browse PGs and book a bed to get started!</p>
                    <button className="btn btn-primary" onClick={() => navigate('pg-list')}>Browse PGs</button>
                </div>
            ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                    {bookings.map(b => (
                        <BookingCard
                            key={b.id}
                            booking={b}
                            onCancel={handleCancel}
                            cancelling={cancelling}
                            onCopy={handleCopy}
                            copiedId={copiedId}
                            navigate={navigate}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

function BookingCard({ booking: b, onCancel, cancelling, onCopy, copiedId, navigate, highlight }) {
    const cfg = STATUS_CONFIG[b.status] || STATUS_CONFIG.PENDING
    return (
        <div className="card" style={{ padding:'0', border: highlight ? '2px solid var(--purple)' : '1px solid var(--border)', overflow:'hidden' }}>
            <div style={{ height:4, background: b.status === 'CONFIRMED' ? '#10B981' : b.status === 'CANCELLED' ? '#EF4444' : '#F59E0B' }} />
            <div style={{ padding:'1.5rem' }}>
                <div style={{ display:'flex', alignItems:'start', justifyContent:'space-between', gap:'1rem', flexWrap:'wrap' }}>
                    <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', marginBottom:'1rem', flexWrap:'wrap' }}>
                            <div style={{ width:42, height:42, borderRadius:12, background:'var(--warm)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.4rem', flexShrink:0 }}>🏠</div>
                            <div>
                                <h3 style={{ fontSize:'1.05rem', color:'var(--deep)', fontFamily:'Poppins,sans-serif', marginBottom:2 }}>{b.pgName || 'PG Booking'}</h3>
                                <p style={{ fontSize:'12px', color:'var(--muted)' }}>📍 {b.pgCity || ''} {b.pgAddress ? `· ${b.pgAddress}` : ''}</p>
                            </div>
                            <span className={`badge ${cfg.badge}`} style={{ marginLeft:'auto' }}>{cfg.label}</span>
                        </div>
                        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(130px,1fr))', gap:'0.6rem' }}>
                            <div style={{ background:'#F3F0FF', borderRadius:10, padding:'0.7rem 0.9rem', border:'1px solid #DDD6FE' }}>
                                <div style={{ fontSize:'0.65rem', color:'var(--purple)', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:3 }}>Booking ID</div>
                                <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                                    <span style={{ fontWeight:800, color:'var(--purple)', fontSize:'0.95rem' }}>#{b.id}</span>
                                    <button onClick={() => onCopy(b.id)} style={{ background:'none', border:'none', cursor:'pointer', fontSize:'0.85rem' }}>{copiedId === b.id ? '✅' : '📋'}</button>
                                </div>
                            </div>
                            {b.bedNumber   && <InfoBox label="BED"      value={`🛏️ Bed ${b.bedNumber}`}   color="#F0F9FF" border="#BAE6FD" textColor="#0369A1" />}
                            {b.roomNumber  && <InfoBox label="ROOM"     value={`🚪 Room ${b.roomNumber}`} color="#FFF7ED" border="#FED7AA" textColor="#C2410C" />}
                            {b.categoryName && <InfoBox label="CATEGORY" value={b.categoryName}            color="#FDF4FF" border="#E9D5FF" textColor="#7C3AED" />}
                            {b.checkInDate  && <InfoBox label="MOVE-IN"  value={new Date(b.checkInDate).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}  color="#F0FDF4" border="#BBF7D0" textColor="#166534" />}
                            {b.checkOutDate && <InfoBox label="LEASE TILL" value={new Date(b.checkOutDate).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})} color="#FFF1F2" border="#FECDD3" textColor="#9F1239" />}
                            {b.roomPrice    && <InfoBox label="RENT"     value={`₹${b.roomPrice.toLocaleString()}/mo`} color="#FFFBEB" border="#FDE68A" textColor="#D97706" />}
                        </div>
                    </div>
                    <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem', minWidth:110 }}>
                        {b.pgId && <button className="btn btn-ghost btn-sm" onClick={() => navigate('pg-detail', b.pgId)}>🏠 View PG</button>}
                        {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                            <button className="btn btn-danger btn-sm" onClick={() => onCancel(b.id)} disabled={cancelling === b.id}>
                                {cancelling === b.id ? 'Cancelling...' : '❌ Cancel'}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

function InfoBox({ label, value, color = '#F9FAFB', border = '#E5E7EB', textColor = 'var(--text)' }) {
    return (
        <div style={{ background:color, borderRadius:10, padding:'0.7rem 0.9rem', border:`1px solid ${border}` }}>
            <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:3 }}>{label}</div>
            <div style={{ fontWeight:700, fontSize:'0.88rem', color:textColor }}>{value}</div>
        </div>
    )
}