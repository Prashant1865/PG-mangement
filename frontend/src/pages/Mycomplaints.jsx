import { useState, useEffect } from 'react'
import { api } from '../api'

const CATEGORY_CONFIG = {
    MAINTENANCE:   { emoji: '🔧', label: 'Maintenance',    color: '#FFF7ED', border: '#FED7AA', text: '#C2410C' },
    CLEANLINESS:   { emoji: '🧹', label: 'Cleanliness',    color: '#F0FDF4', border: '#BBF7D0', text: '#166534' },
    FOOD:          { emoji: '🍽️', label: 'Food / Mess',    color: '#FFF1F2', border: '#FECDD3', text: '#9F1239' },
    SECURITY:      { emoji: '🔒', label: 'Security',       color: '#EFF6FF', border: '#BFDBFE', text: '#1D4ED8' },
    NOISE:         { emoji: '🔊', label: 'Noise',          color: '#FDF4FF', border: '#E9D5FF', text: '#7C3AED' },
    WATER_SUPPLY:  { emoji: '💧', label: 'Water Supply',   color: '#F0F9FF', border: '#BAE6FD', text: '#0369A1' },
    ELECTRICITY:   { emoji: '⚡', label: 'Electricity',    color: '#FFFBEB', border: '#FDE68A', text: '#D97706' },
    INTERNET:      { emoji: '📶', label: 'Internet / WiFi',color: '#F3F0FF', border: '#DDD6FE', text: '#7C3AED' },
    OTHER:         { emoji: '📌', label: 'Other',          color: '#F9FAFB', border: '#E5E7EB', text: '#374151' },
}

const STATUS_CONFIG = {
    OPEN:        { badge: 'badge-warning', label: '🔴 Open',        color: '#D97706', bg: '#FFFBEB' },
    IN_PROGRESS: { badge: 'badge-info',    label: '🔵 In Progress', color: '#2563EB', bg: '#EFF6FF' },
    RESOLVED:    { badge: 'badge-success', label: '✅ Resolved',    color: '#059669', bg: '#ECFDF5' },
    REJECTED:    { badge: 'badge-danger',  label: '❌ Rejected',    color: '#E11D48', bg: '#FFF1F2' },
}

export default function MyComplaints({ user, navigate }) {
    const [complaints, setComplaints]       = useState([])
    const [loading, setLoading]             = useState(true)
    const [showForm, setShowForm]           = useState(false)
    const [pgs, setPgs]                     = useState([])
    const [filterStatus, setFilterStatus]   = useState('ALL')
    const [expandedId, setExpandedId]       = useState(null)

    useEffect(() => {
        if (!user?.id) { setLoading(false); return }
        fetchComplaints()
        fetchUserPgs()
    }, [user])

    const fetchComplaints = async () => {
        setLoading(true)
        try {
            const data = await api.get('/complaint/user/' + user.id)
            setComplaints(Array.isArray(data) ? data : [])
        } catch { setComplaints([]) }
        finally { setLoading(false) }
    }

    const fetchUserPgs = async () => {
        try {
            // Sirf confirmed bookings wale PGs complaint ke liye available honge
            const bookings = await api.get('/booking/user/' + user.id)
            if (Array.isArray(bookings)) {
                const uniquePgs = []
                const seen = new Set()
                bookings.forEach(b => {
                    if (b.pgId && b.status === 'CONFIRMED' && !seen.has(b.pgId)) {
                        seen.add(b.pgId)
                        uniquePgs.push({ id: b.pgId, name: b.pgName, city: b.pgCity })
                    }
                })
                setPgs(uniquePgs)
            }
        } catch { setPgs([]) }
    }

    const filtered = filterStatus === 'ALL'
        ? complaints
        : complaints.filter(c => c.status === filterStatus)

    if (!user) return (
        <div className="empty-state" style={{ paddingTop:'6rem' }}>
            <span className="emoji">🔐</span>
            <h3>Please Login</h3>
            <p style={{ marginBottom:'1.5rem' }}>Login to raise or view your complaints.</p>
            <button className="btn btn-primary" onClick={() => navigate('login')}>Login Now</button>
        </div>
    )

    return (
        <div className="page">
            {/* Header */}
            <div style={{ marginBottom:'2rem' }}>
                <div style={{ display:'inline-block', background:'var(--grad-orange)', borderRadius:50, padding:'0.25rem 1rem', marginBottom:'0.6rem', color:'white', fontSize:'0.75rem', fontWeight:800, letterSpacing:'1px' }}>
                    MY ACCOUNT
                </div>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'1rem' }}>
                    <div>
                        <h1 style={{ fontSize:'clamp(1.5rem,4vw,2rem)', color:'var(--deep)', fontFamily:'Poppins,sans-serif', marginBottom:'0.3rem' }}>
                            My Complaints
                        </h1>
                        <p style={{ color:'var(--muted)' }}>Raise issues and track their resolution status</p>
                    </div>
                    <button
                        className="btn btn-primary"
                        onClick={() => setShowForm(true)}
                        style={{ background:'var(--grad-orange)', flexShrink:0 }}
                    >
                        ➕ Raise Complaint
                    </button>
                </div>
            </div>

            {/* Stats strip */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(130px,1fr))', gap:'0.75rem', marginBottom:'1.5rem' }}>
                {[
                    { label:'Total',       count: complaints.length,                                    color:'#F3F0FF', border:'#DDD6FE', text:'var(--purple)' },
                    { label:'Open',        count: complaints.filter(c => c.status==='OPEN').length,      color:'#FFFBEB', border:'#FDE68A', text:'#D97706' },
                    { label:'In Progress', count: complaints.filter(c => c.status==='IN_PROGRESS').length, color:'#EFF6FF', border:'#BFDBFE', text:'#1D4ED8' },
                    { label:'Resolved',    count: complaints.filter(c => c.status==='RESOLVED').length,  color:'#ECFDF5', border:'#A7F3D0', text:'#059669' },
                ].map(s => (
                    <div key={s.label} style={{ background:s.color, border:`1px solid ${s.border}`, borderRadius:12, padding:'0.8rem 1rem', textAlign:'center' }}>
                        <div style={{ fontSize:'1.6rem', fontWeight:800, color:s.text }}>{s.count}</div>
                        <div style={{ fontSize:'0.72rem', color:'var(--muted)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.5px' }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Filter tabs */}
            <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', marginBottom:'1.25rem' }}>
                {['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'].map(s => (
                    <button
                        key={s}
                        onClick={() => setFilterStatus(s)}
                        className="btn btn-sm"
                        style={{
                            background: filterStatus === s ? 'var(--grad-purple)' : '#F3F0FF',
                            color:      filterStatus === s ? 'white'              : 'var(--purple)',
                            border:     '2px solid ' + (filterStatus === s ? 'transparent' : '#DDD6FE'),
                        }}
                    >
                        {s === 'ALL' ? '📋 All' : (STATUS_CONFIG[s]?.label || s)}
                    </button>
                ))}
            </div>

            {/* Complaints list */}
            {loading ? (
                <div className="loading-state"><div className="spinner" /> Loading complaints...</div>
            ) : filtered.length === 0 ? (
                <div className="empty-state">
                    <span className="emoji">📭</span>
                    <h3>{filterStatus === 'ALL' ? 'No Complaints Yet' : `No ${filterStatus.replace('_', ' ')} complaints`}</h3>
                    <p style={{ marginBottom:'1.5rem' }}>
                        {filterStatus === 'ALL'
                            ? 'Facing an issue at your PG? Raise a complaint and the admin will resolve it.'
                            : 'Try switching to a different filter.'}
                    </p>
                    {filterStatus === 'ALL' && (
                        <button className="btn btn-primary" onClick={() => setShowForm(true)}>➕ Raise First Complaint</button>
                    )}
                </div>
            ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                    {filtered.map(c => (
                        <ComplaintCard
                            key={c.id}
                            complaint={c}
                            expanded={expandedId === c.id}
                            onToggle={() => setExpandedId(expandedId === c.id ? null : c.id)}
                        />
                    ))}
                </div>
            )}

            {/* Raise Complaint Modal */}
            {showForm && (
                <RaiseComplaintModal
                    user={user}
                    pgs={pgs}
                    onClose={() => setShowForm(false)}
                    onSuccess={() => { setShowForm(false); fetchComplaints() }}
                />
            )}
        </div>
    )
}

// ── Complaint Card ──────────────────────────────────────────────────────────
function ComplaintCard({ complaint: c, expanded, onToggle }) {
    const cat = CATEGORY_CONFIG[c.category] || CATEGORY_CONFIG.OTHER
    const st  = STATUS_CONFIG[c.status]     || STATUS_CONFIG.OPEN

    return (
        <div className="card" style={{ padding:0, border:'1px solid var(--border)', overflow:'hidden' }}>
            {/* Status colour bar on top */}
            <div style={{ height:4, background: c.status==='RESOLVED' ? '#10B981' : c.status==='IN_PROGRESS' ? '#3B82F6' : c.status==='REJECTED' ? '#EF4444' : '#F59E0B' }} />

            <div style={{ padding:'1.25rem 1.5rem' }}>
                {/* Top row */}
                <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'1rem', flexWrap:'wrap' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', flex:1, minWidth:0 }}>
                        <div style={{ width:44, height:44, borderRadius:12, background:cat.color, border:`1px solid ${cat.border}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.3rem', flexShrink:0 }}>
                            {cat.emoji}
                        </div>
                        <div style={{ minWidth:0 }}>
                            <h3 style={{ fontSize:'1rem', color:'var(--deep)', fontFamily:'Poppins,sans-serif', marginBottom:3, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                                {c.title || c.subject}
                            </h3>
                            <p style={{ fontSize:'0.78rem', color:'var(--muted)' }}>
                                🏠 {c.pg?.name || c.pgName || 'PG'} · 📍 {c.pg?.city || c.pgCity || ''}
                            </p>
                        </div>
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:'0.5rem', flexShrink:0 }}>
                        <span className={`badge ${st.badge}`}>{st.label}</span>
                        <button
                            onClick={onToggle}
                            style={{ background:'#F3F0FF', border:'2px solid #DDD6FE', color:'var(--purple)', borderRadius:8, padding:'4px 10px', cursor:'pointer', fontSize:'0.8rem', fontWeight:700 }}
                        >
                            {expanded ? '▲ Less' : '▼ More'}
                        </button>
                    </div>
                </div>

                {/* Info chips */}
                <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', marginTop:'0.875rem' }}>
                    <span style={{ background:cat.color, color:cat.text, border:`1px solid ${cat.border}`, borderRadius:50, padding:'3px 10px', fontSize:'0.72rem', fontWeight:700 }}>
                        {cat.emoji} {cat.label}
                    </span>
                    {c.createdAt && (
                        <span style={{ background:'#F9FAFB', color:'var(--muted)', border:'1px solid var(--border)', borderRadius:50, padding:'3px 10px', fontSize:'0.72rem', fontWeight:700 }}>
                            🗓️ {new Date(c.createdAt).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })}
                        </span>
                    )}
                    {c.resolvedAt && (
                        <span style={{ background:'#ECFDF5', color:'#059669', border:'1px solid #A7F3D0', borderRadius:50, padding:'3px 10px', fontSize:'0.72rem', fontWeight:700 }}>
                            ✅ Resolved {new Date(c.resolvedAt).toLocaleDateString('en-IN', { day:'2-digit', month:'short' })}
                        </span>
                    )}
                    <span style={{ background:'#F3F0FF', color:'var(--purple)', border:'1px solid #DDD6FE', borderRadius:50, padding:'3px 10px', fontSize:'0.72rem', fontWeight:700 }}>
                        #ID {c.id}
                    </span>
                </div>

                {/* Expanded section */}
                {expanded && (
                    <div style={{ marginTop:'1rem', borderTop:'2px solid #F3F0FF', paddingTop:'1rem' }}>
                        <div style={{ marginBottom:'0.875rem' }}>
                            <div style={{ fontSize:'0.72rem', fontWeight:800, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'0.4rem' }}>Your Description</div>
                            <p style={{ fontSize:'0.9rem', color:'var(--text)', lineHeight:1.7, background:'#F9FAFB', borderRadius:10, padding:'0.875rem 1rem', border:'1px solid var(--border)' }}>
                                {c.description}
                            </p>
                        </div>

                        {/* Admin reply — supports both adminReply and adminRemark field names */}
                        {(c.adminReply || c.adminRemark) && (
                            <div style={{ background: c.status==='REJECTED' ? '#FFF1F2' : '#ECFDF5', border:`1px solid ${c.status==='REJECTED' ? '#FECDD3' : '#A7F3D0'}`, borderRadius:10, padding:'0.875rem 1rem' }}>
                                <div style={{ fontSize:'0.72rem', fontWeight:800, color: c.status==='REJECTED' ? '#9F1239' : '#065F46', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:'0.4rem' }}>
                                    {c.status === 'REJECTED' ? '❌ Admin Remark' : '✅ Admin Resolution Note'}
                                </div>
                                <p style={{ fontSize:'0.9rem', color: c.status==='REJECTED' ? '#9F1239' : '#065F46', lineHeight:1.7 }}>
                                    {c.adminReply || c.adminRemark}
                                </p>
                            </div>
                        )}

                        {(c.status === 'OPEN' || c.status === 'IN_PROGRESS') && !(c.adminReply || c.adminRemark) && (
                            <div style={{ background:'#FFFBEB', border:'1px solid #FDE68A', borderRadius:10, padding:'0.75rem 1rem', display:'flex', alignItems:'center', gap:'0.5rem' }}>
                                <span>⏳</span>
                                <span style={{ fontSize:'0.85rem', color:'#D97706', fontWeight:600 }}>
                                    Your complaint is with the admin. You'll see their response here once they act on it.
                                </span>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

// ── Raise Complaint Modal ───────────────────────────────────────────────────
function RaiseComplaintModal({ user, pgs, onClose, onSuccess }) {
    const [form, setForm] = useState({
        pgId:        pgs.length === 1 ? pgs[0].id : '',
        title:       '',
        category:    '',
        description: '',
    })
    const [loading, setLoading] = useState(false)
    const [error, setError]     = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        if (!form.pgId)             { setError('Please select a PG'); return }
        if (!form.category)         { setError('Please select a category'); return }
        if (!form.title.trim())     { setError('Title is required'); return }
        if (!form.description.trim()) { setError('Description is required'); return }

        setLoading(true)
        try {
            await api.post('/complaint/create', {
                userId:      user.id,
                pgId:        Number(form.pgId),
                title:       form.title.trim(),
                subject:     form.title.trim(),      // backend dono field support karta hai
                description: form.description.trim(),
                category:    form.category,
            })
            onSuccess()
        } catch (err) {
            try { setError(JSON.parse(err.message).error || err.message) }
            catch { setError(err.message || 'Kuch galat hua. Try again.') }
        } finally { setLoading(false) }
    }

    return (
        <div
            style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:3000, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem', overflowY:'auto' }}
            onClick={onClose}
        >
            <div
                style={{ background:'#fff', borderRadius:20, width:'100%', maxWidth:500, boxShadow:'0 24px 60px rgba(0,0,0,0.22)', overflow:'hidden', margin:'auto' }}
                onClick={e => e.stopPropagation()}
            >
                {/* Modal Header */}
                <div style={{ background:'var(--grad-orange)', padding:'1.5rem', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                        <div style={{ width:48, height:48, background:'rgba(255,255,255,0.2)', borderRadius:14, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.5rem' }}>📝</div>
                        <div>
                            <div style={{ color:'white', fontWeight:800, fontSize:'1.05rem', fontFamily:'Poppins,sans-serif' }}>Raise a Complaint</div>
                            <div style={{ color:'rgba(255,255,255,0.75)', fontSize:'0.78rem' }}>Admin will be notified immediately</div>
                        </div>
                    </div>
                    <button onClick={onClose} style={{ background:'rgba(255,255,255,0.2)', border:'none', color:'white', width:32, height:32, borderRadius:'50%', cursor:'pointer', fontSize:18, display:'flex', alignItems:'center', justifyContent:'center' }}>×</button>
                </div>

                {/* Modal Body */}
                <form onSubmit={handleSubmit} style={{ padding:'1.5rem' }}>
                    {error && (
                        <div style={{ background:'#FEF2F2', border:'1px solid #FECACA', color:'#B91C1C', padding:'10px 14px', borderRadius:10, fontSize:'0.85rem', marginBottom:'1rem', fontWeight:600 }}>
                            ⚠️ {error}
                        </div>
                    )}

                    {/* PG select */}
                    <div className="form-group">
                        <label className="form-label">🏠 Select PG</label>
                        {pgs.length === 0 ? (
                            <div style={{ background:'#FFF1F2', border:'1px solid #FECDD3', borderRadius:10, padding:'0.75rem 1rem', color:'#9F1239', fontSize:'0.85rem', fontWeight:600 }}>
                                ❌ No active bookings found. You need a confirmed booking to raise a complaint.
                            </div>
                        ) : (
                            <select
                                className="form-select"
                                value={form.pgId}
                                onChange={e => setForm({ ...form, pgId: e.target.value })}
                                required
                            >
                                <option value="">-- Select your PG --</option>
                                {pgs.map(pg => (
                                    <option key={pg.id} value={pg.id}>{pg.name} ({pg.city})</option>
                                ))}
                            </select>
                        )}
                    </div>

                    {/* Category grid */}
                    <div className="form-group">
                        <label className="form-label">📂 Category</label>
                        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'0.5rem' }}>
                            {Object.entries(CATEGORY_CONFIG).map(([key, cfg]) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setForm({ ...form, category: key })}
                                    style={{
                                        background: form.category === key ? cfg.color : '#F9FAFB',
                                        border: `2px solid ${form.category === key ? cfg.border : 'var(--border)'}`,
                                        borderRadius:10, padding:'0.5rem 0.4rem', cursor:'pointer',
                                        display:'flex', flexDirection:'column', alignItems:'center', gap:3,
                                        transition:'all 0.15s', fontFamily:'Nunito,sans-serif',
                                    }}
                                >
                                    <span style={{ fontSize:'1.1rem' }}>{cfg.emoji}</span>
                                    <span style={{ fontSize:'0.65rem', fontWeight:700, color: form.category === key ? cfg.text : 'var(--muted)', textAlign:'center', lineHeight:1.2 }}>{cfg.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Title */}
                    <div className="form-group">
                        <label className="form-label">📋 Title <span style={{ color:'var(--muted)', fontWeight:400, fontSize:'0.78rem' }}>(short summary)</span></label>
                        <input
                            className="form-input"
                            placeholder="e.g. Washroom tap leaking since 3 days"
                            value={form.title}
                            maxLength={120}
                            onChange={e => setForm({ ...form, title: e.target.value })}
                            required
                        />
                        <div style={{ textAlign:'right', fontSize:'0.72rem', color:'var(--muted)', marginTop:4 }}>{form.title.length}/120</div>
                    </div>

                    {/* Description */}
                    <div className="form-group">
                        <label className="form-label">📝 Detailed Description</label>
                        <textarea
                            className="form-input"
                            rows={4}
                            placeholder="Explain the issue in detail — what happened, where exactly, since when, etc."
                            value={form.description}
                            maxLength={1000}
                            onChange={e => setForm({ ...form, description: e.target.value })}
                            style={{ resize:'vertical', minHeight:100 }}
                            required
                        />
                        <div style={{ textAlign:'right', fontSize:'0.72rem', color:'var(--muted)', marginTop:4 }}>{form.description.length}/1000</div>
                    </div>

                    <div style={{ display:'flex', gap:'0.75rem' }}>
                        <button type="button" className="btn btn-ghost" onClick={onClose} style={{ flex:1, justifyContent:'center' }}>
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ flex:2, justifyContent:'center', background:'var(--grad-orange)' }}
                            disabled={loading || pgs.length === 0}
                        >
                            {loading ? '⏳ Submitting...' : '📤 Submit Complaint'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}