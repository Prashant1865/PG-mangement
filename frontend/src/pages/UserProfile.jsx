import { useState, useEffect, useRef } from 'react'
import { api } from '../api'

const STATUS_CONFIG = {
    CONFIRMED: { color:'#059669', bg:'#ECFDF5', border:'#A7F3D0', label:'✅ Confirmed' },
    PENDING:   { color:'#D97706', bg:'#FFFBEB', border:'#FDE68A', label:'⏳ Pending'   },
    CANCELLED: { color:'#E11D48', bg:'#FFF1F2', border:'#FECDD3', label:'❌ Cancelled' },
    COMPLETED: { color:'#2563EB', bg:'#EFF6FF', border:'#BFDBFE', label:'🏁 Completed' },
}

export default function UserProfile({ user, onUserUpdate, navigate }) {
    const [profile, setProfile]           = useState(null)
    const [loading, setLoading]           = useState(true)
    const [tab, setTab]                   = useState('profile')  // profile | password | bookings
    const [saving, setSaving]             = useState(false)
    const [error, setError]               = useState('')
    const [success, setSuccess]           = useState('')
    const [editMode, setEditMode]         = useState(false)
    const [photoPreview, setPhotoPreview] = useState(null)
    const [photoUploading, setPhotoUploading] = useState(false)
    const fileInputRef = useRef(null)

    // Profile form
    const [form, setForm] = useState({ name:'', phone:'', gender:'', profilePhoto:'', currentPassword:'' })

    // Password form
    const [pwForm, setPwForm] = useState({ currentPassword:'', newPassword:'', confirmPassword:'' })
    const [pwSaving, setPwSaving]   = useState(false)
    const [pwError, setPwError]     = useState('')
    const [pwSuccess, setPwSuccess] = useState('')
    const [showPw, setShowPw]       = useState({ cur:false, new:false, con:false })

    // Bookings
    const [bookings, setBookings]         = useState([])
    const [bookingsLoading, setBookingsLoading] = useState(false)
    const [bookingFilter, setBookingFilter] = useState('ALL')

    useEffect(() => {
        if (!user) { navigate('login'); return }
        api.get('/user/profile')
            .then(data => {
                setProfile(data)
                setForm({ name: data.name||'', phone: data.phone||'', gender: data.gender||'', profilePhoto: data.profilePhoto||'', currentPassword:'' })
                setPhotoPreview(data.profilePhoto || null)
            })
            .catch(err => {
                if (err.message?.includes('Session') || err.message?.includes('401')) {
                    localStorage.removeItem('pgUser'); navigate('login')
                } else setError('Failed to load profile: ' + err.message)
            })
            .finally(() => setLoading(false))
    }, [])

    // Load bookings when tab switches
    useEffect(() => {
        if (tab !== 'bookings' || !user?.id) return
        setBookingsLoading(true)
        api.get('/booking/user/' + user.id)
            .then(d => setBookings(Array.isArray(d) ? d : []))
            .catch(() => setBookings([]))
            .finally(() => setBookingsLoading(false))
    }, [tab])

    // ── Photo ──────────────────────────────────────────────────
    const handlePhotoChange = (e) => {
        const file = e.target.files[0]
        if (!file) return
        if (file.size > 2 * 1024 * 1024) { setError('Photo must be < 2MB'); return }
        if (!file.type.startsWith('image/')) { setError('Only image files allowed'); return }
        setPhotoUploading(true)
        const reader = new FileReader()
        reader.onload = ev => { setPhotoPreview(ev.target.result); setForm(p => ({...p, profilePhoto: ev.target.result})); setPhotoUploading(false) }
        reader.onerror = () => { setError('Failed to read photo'); setPhotoUploading(false) }
        reader.readAsDataURL(file)
    }

    // ── Save profile ───────────────────────────────────────────
    const handleSave = async (e) => {
        e.preventDefault()
        if (!form.name.trim())    { setError('Name required'); return }
        if (!form.phone.trim())   { setError('Phone required'); return }
        if (!form.currentPassword){ setError('Current password required to save changes'); return }
        setSaving(true); setError(''); setSuccess('')
        try {
            const res = await api.put('/user/profile', form)
            setProfile(res.user)
            setPhotoPreview(res.user.profilePhoto || null)
            // App.jsx ka handleUserUpdate → saveUserToStorage call hoga
            // jo sirf safe fields (token, id, role, name, email, gender) store karega
            // profilePhoto localStorage mein nahi jaayegi — sirf React state mein rahegi
            if (onUserUpdate) onUserUpdate(res.user)
            setSuccess('Profile updated successfully! ✅')
            setEditMode(false)
            setForm(p => ({...p, currentPassword:''}))
        } catch(err) { setError(err.message || 'Update failed') }
        finally { setSaving(false) }
    }

    // ── Change password ────────────────────────────────────────
    const handlePasswordChange = async (e) => {
        e.preventDefault()
        setPwError(''); setPwSuccess('')
        if (!pwForm.currentPassword)                          { setPwError('Current password required'); return }
        if (pwForm.newPassword.length < 6)                    { setPwError('New password min 6 characters'); return }
        if (pwForm.newPassword !== pwForm.confirmPassword)    { setPwError('Passwords do not match'); return }
        if (pwForm.newPassword === pwForm.currentPassword)    { setPwError('New password cannot be same as current'); return }
        setPwSaving(true)
        try {
            await api.put('/user/profile', {
                name: profile.name, phone: profile.phone, gender: profile.gender,
                currentPassword: pwForm.currentPassword,
                newPassword: pwForm.newPassword,
            })
            setPwSuccess('Password changed successfully! ✅')
            setPwForm({ currentPassword:'', newPassword:'', confirmPassword:'' })
        } catch(err) { setPwError(err.message || 'Failed to change password') }
        finally { setPwSaving(false) }
    }

    // ── Helpers ────────────────────────────────────────────────
    const roleInfo = (role) => {
        if (role === 'ROLE_SUPER_ADMIN') return { label:'👑 Super Admin', grad:'linear-gradient(135deg,#F59E0B,#FBBF24)', shadow:'rgba(245,158,11,0.4)' }
        if (role === 'ROLE_ADMIN')       return { label:'🛡️ Admin',       grad:'linear-gradient(135deg,#3D2EAC,#7C5CF6)', shadow:'rgba(61,46,172,0.4)' }
        return                                   { label:'👤 User',         grad:'linear-gradient(135deg,#10B981,#34D399)', shadow:'rgba(16,185,129,0.4)' }
    }
    const genderLabel = g => ({ MALE:'👨 Male', FEMALE:'👩 Female', OTHER:'🧑 Other' })[g?.toUpperCase()] || '—'
    const formatDate  = d => {
        if (!d) return '—'
        try {
            const date = new Date(d)
            // 1970 check — invalid/null date
            if (date.getFullYear() <= 1970) return '—'
            return date.toLocaleDateString('en-IN', {day:'numeric', month:'long', year:'numeric'})
        } catch { return '—' }
    }

    const filteredBookings = bookingFilter === 'ALL' ? bookings : bookings.filter(b => b.status === bookingFilter)

    if (!user)    return null
    if (loading)  return <div className="loading-state" style={{paddingTop:'6rem'}}><div className="spinner"/> Loading profile...</div>

    const role = roleInfo(profile?.role)
    const currentPhoto = editMode ? photoPreview : profile?.profilePhoto

    const TABS = [
        { id:'profile',  icon:'👤', label:'Profile'         },
        { id:'password', icon:'🔑', label:'Change Password'  },
        { id:'bookings', icon:'📋', label:'Booking History'  },
    ]

    return (
        <div className="page" style={{ maxWidth:720, margin:'0 auto' }}>
            <div style={{ marginBottom:'1.5rem' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => navigate('home')}>← Back</button>
            </div>

            {/* ── HERO ── */}
            <div style={{ background:'linear-gradient(135deg,#0D0B1E,#1A1040,#0D0B1E)', borderRadius:20, padding:'2rem', marginBottom:'1.5rem', position:'relative', overflow:'hidden' }}>
                <div style={{ position:'absolute',inset:0,backgroundImage:'radial-gradient(ellipse at 80% 50%,rgba(124,92,246,0.2),transparent 60%)',pointerEvents:'none' }} />
                <div style={{ position:'absolute',inset:0,backgroundImage:'radial-gradient(rgba(255,255,255,0.04) 1px,transparent 1px)',backgroundSize:'24px 24px',pointerEvents:'none' }} />
                <div style={{ position:'relative', display:'flex', alignItems:'center', gap:'1.25rem', flexWrap:'wrap' }}>

                    {/* Avatar */}
                    <div style={{ position:'relative', flexShrink:0 }}>
                        <div style={{ width:90, height:90, borderRadius:'50%', background: currentPhoto ? 'transparent' : 'linear-gradient(135deg,#FF6B2B,#FF9B5E)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'2.2rem', fontWeight:800, color:'white', boxShadow:'0 8px 28px rgba(255,107,43,0.4)', overflow:'hidden', border:'3px solid rgba(255,255,255,0.15)' }}>
                            {currentPhoto
                                ? <img src={currentPhoto} alt="profile" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                                : profile?.name?.charAt(0)?.toUpperCase()}
                        </div>
                        {editMode && (
                            <button type="button" onClick={() => fileInputRef.current?.click()}
                                    style={{ position:'absolute', bottom:0, right:0, width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#FF6B2B,#FF9B5E)', border:'2px solid white', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', fontSize:'13px', color:'white' }}>
                                📷
                            </button>
                        )}
                    </div>

                    <div style={{ flex:1, minWidth:0 }}>
                        <h1 style={{ fontSize:'1.5rem', color:'white', marginBottom:4, fontFamily:'var(--font-display)', letterSpacing:'-0.5px' }}>{profile?.name}</h1>
                        <p style={{ color:'rgba(255,255,255,0.5)', fontSize:'13px', marginBottom:8 }}>{profile?.email}</p>
                        <span style={{ background:role.grad, color:'white', padding:'4px 14px', borderRadius:50, fontSize:'11px', fontWeight:700, boxShadow:`0 2px 8px ${role.shadow}` }}>{role.label}</span>
                    </div>

                    <div style={{ display:'flex', flexDirection:'column', gap:'0.5rem', alignItems:'flex-end' }}>
            <span style={{ background:'rgba(255,255,255,0.1)', color:'rgba(255,255,255,0.7)', padding:'4px 12px', borderRadius:50, fontSize:'11px', fontWeight:700 }}>
              📅 Since {formatDate(profile?.createdDate)}
            </span>
                        <span style={{ background: profile?.status === 'ACTIVE' ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)', color: profile?.status === 'ACTIVE' ? '#34D399' : '#FB7185', padding:'4px 12px', borderRadius:50, fontSize:'11px', fontWeight:700 }}>
              {profile?.status === 'ACTIVE' ? '🟢 Active' : '🔴 Inactive'}
            </span>
                    </div>
                </div>
            </div>

            {/* ── TABS ── */}
            <div style={{ display:'flex', gap:'0.3rem', background:'var(--surface)', borderRadius:14, padding:'0.3rem', marginBottom:'1.5rem', border:'1px solid var(--border)' }}>
                {TABS.map(t => (
                    <button key={t.id} onClick={() => { setTab(t.id); setError(''); setSuccess('') }}
                            style={{ flex:1, padding:'0.6rem', borderRadius:10, border:'none', cursor:'pointer', fontSize:'0.83rem', fontWeight: tab===t.id ? 700 : 600, fontFamily:'var(--font-body)', transition:'all 0.2s',
                                background: tab===t.id ? 'linear-gradient(135deg,#3D2EAC,#7C5CF6)' : 'transparent',
                                color: tab===t.id ? 'white' : 'var(--muted)',
                                boxShadow: tab===t.id ? '0 4px 14px rgba(61,46,172,0.35)' : 'none',
                            }}>
                        {t.icon} {t.label}
                    </button>
                ))}
            </div>

            {error   && <div className="alert alert-error"   style={{ marginBottom:'1rem' }}>{error}</div>}
            {success && <div className="alert alert-success" style={{ marginBottom:'1rem' }}>{success}</div>}

            {/* ══════════════════════════════════════════
          TAB 1 — PROFILE
      ══════════════════════════════════════════ */}
            {tab === 'profile' && (
                <div className="card" style={{ padding:0 }}>
                    <div style={{ padding:'1.25rem 1.5rem', borderBottom:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <h2 style={{ fontSize:'1rem', color:'var(--ink)', fontWeight:700 }}>👤 Profile Details</h2>
                        {!editMode && (
                            <button className="btn btn-primary btn-sm" style={{ background:'linear-gradient(135deg,#3D2EAC,#7C5CF6)' }}
                                    onClick={() => { setEditMode(true); setError(''); setSuccess('') }}>✏️ Edit Profile</button>
                        )}
                    </div>

                    {/* VIEW mode */}
                    {!editMode && profile && (
                        <>
                            {[
                                ['👤','Full Name',    profile.name],
                                ['📧','Email',        profile.email],
                                ['📱','Phone',        profile.phone || '—'],
                                ['⚧', 'Gender',       genderLabel(profile.gender)],
                                ['🎂','Member Since', formatDate(profile.createdDate)],
                            ].map(([icon, label, value]) => (
                                <div key={label} style={{ display:'flex', alignItems:'center', gap:'1rem', padding:'1rem 1.5rem', borderBottom:'1px solid var(--border)' }}>
                                    <div style={{ width:40, height:40, borderRadius:12, background:'var(--surface)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.1rem', flexShrink:0 }}>{icon}</div>
                                    <div>
                                        <div style={{ fontSize:'11px', color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.5px', fontWeight:700, marginBottom:2 }}>{label}</div>
                                        <div style={{ fontWeight:600, color:'var(--ink)', fontSize:'0.95rem' }}>{value}</div>
                                    </div>
                                </div>
                            ))}
                            <div style={{ padding:'1rem 1.5rem' }}>
                                <p style={{ fontSize:'0.78rem', color:'var(--muted)' }}>To change your password, use the <strong>Change Password</strong> tab above.</p>
                            </div>
                        </>
                    )}

                    {/* EDIT mode */}
                    {editMode && (
                        <form onSubmit={handleSave} style={{ padding:'1.5rem' }}>

                            {/* Photo upload */}
                            <div className="form-group">
                                <label className="form-label">📷 Profile Photo</label>
                                <div style={{ border:'2px dashed var(--border)', borderRadius:16, padding:'1.5rem', textAlign:'center', background:'var(--surface)' }}>
                                    {photoUploading ? (
                                        <div><div className="spinner" style={{ margin:'0 auto 8px' }} /><p style={{ color:'var(--muted)', fontSize:13 }}>Loading...</p></div>
                                    ) : photoPreview ? (
                                        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'0.75rem' }}>
                                            <div style={{ width:90, height:90, borderRadius:'50%', overflow:'hidden', border:'3px solid #FF6B2B', boxShadow:'0 4px 16px rgba(255,107,43,0.3)' }}>
                                                <img src={photoPreview} alt="preview" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                                            </div>
                                            <p style={{ color:'#166534', fontSize:13, fontWeight:600 }}>✅ Photo ready</p>
                                            <div style={{ display:'flex', gap:'0.5rem' }}>
                                                <button type="button" className="btn btn-outline btn-sm" onClick={() => fileInputRef.current?.click()}>🔄 Change</button>
                                                <button type="button" className="btn btn-danger btn-sm" onClick={() => { setPhotoPreview(null); setForm(p => ({...p, profilePhoto:''})) }}>🗑 Remove</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div style={{ cursor:'pointer' }} onClick={() => fileInputRef.current?.click()}>
                                            <div style={{ fontSize:'2.5rem', marginBottom:8 }}>📷</div>
                                            <p style={{ fontWeight:600, color:'var(--ink)', marginBottom:4 }}>Upload Photo</p>
                                            <p style={{ fontSize:12, color:'var(--muted)', marginBottom:12 }}>JPG, PNG, WEBP · Max 2MB</p>
                                            <button type="button" className="btn btn-ghost btn-sm">📁 Browse</button>
                                        </div>
                                    )}
                                    <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoChange} style={{ display:'none' }} />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">👤 Full Name *</label>
                                <input className="form-input" placeholder="Full name" value={form.name} onChange={e => setForm({...form, name:e.target.value})} required />
                            </div>

                            <div className="form-group">
                                <label className="form-label">📧 Email (cannot be changed)</label>
                                <input className="form-input" value={profile?.email||''} disabled style={{ background:'#F3F4F6', color:'var(--muted)', cursor:'not-allowed' }} />
                            </div>

                            <div className="form-group">
                                <label className="form-label">📱 Phone *</label>
                                <input type="tel" className="form-input" placeholder="+91 98765 43210" value={form.phone} onChange={e => setForm({...form, phone:e.target.value})} required />
                            </div>

                            <div className="form-group">
                                <label className="form-label">⚧ Gender *</label>
                                <select className="form-select" value={form.gender} onChange={e => setForm({...form, gender:e.target.value})} required>
                                    <option value="">-- Select Gender --</option>
                                    <option value="MALE">👨 Male</option>
                                    <option value="FEMALE">👩 Female</option>
                                    <option value="OTHER">🧑 Other</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">🔒 Current Password * (required to save)</label>
                                <input type="password" className="form-input" placeholder="Enter current password to confirm" value={form.currentPassword} onChange={e => setForm({...form, currentPassword:e.target.value})} required />
                            </div>

                            <div style={{ display:'flex', gap:'0.75rem', marginTop:'0.5rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex:1, justifyContent:'center', background:'linear-gradient(135deg,#3D2EAC,#7C5CF6)' }} disabled={saving||photoUploading}>
                                    {saving ? <><span className="spinner" style={{ width:18, height:18, borderTopColor:'white', borderColor:'rgba(255,255,255,0.3)' }} /> Saving...</> : '💾 Save Changes'}
                                </button>
                                <button type="button" className="btn btn-ghost" onClick={() => { setEditMode(false); setPhotoPreview(profile?.profilePhoto||null); setForm({ name:profile.name||'', phone:profile.phone||'', gender:profile.gender||'', profilePhoto:profile.profilePhoto||'', currentPassword:'' }); setError(''); setSuccess('') }}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            )}

            {/* ══════════════════════════════════════════
          TAB 2 — CHANGE PASSWORD
      ══════════════════════════════════════════ */}
            {tab === 'password' && (
                <div className="card" style={{ padding:0 }}>
                    <div style={{ padding:'1.25rem 1.5rem', borderBottom:'1px solid var(--border)' }}>
                        <h2 style={{ fontSize:'1rem', color:'var(--ink)', fontWeight:700 }}>🔑 Change Password</h2>
                        <p style={{ color:'var(--muted)', fontSize:'0.82rem', marginTop:4 }}>Choose a strong password min 6 characters</p>
                    </div>

                    {pwError   && <div className="alert alert-error"   style={{ margin:'1rem 1.5rem 0' }}>{pwError}</div>}
                    {pwSuccess && <div className="alert alert-success" style={{ margin:'1rem 1.5rem 0' }}>{pwSuccess}</div>}

                    <form onSubmit={handlePasswordChange} style={{ padding:'1.5rem' }}>
                        {[
                            { key:'currentPassword', label:'🔒 Current Password',  show: showPw.cur, toggle:() => setShowPw(p=>({...p,cur:!p.cur})) },
                            { key:'newPassword',     label:'🔑 New Password',       show: showPw.new, toggle:() => setShowPw(p=>({...p,new:!p.new})) },
                            { key:'confirmPassword', label:'✅ Confirm New Password',show: showPw.con, toggle:() => setShowPw(p=>({...p,con:!p.con})) },
                        ].map(({ key, label, show, toggle }) => (
                            <div className="form-group" key={key}>
                                <label className="form-label">{label}</label>
                                <div style={{ position:'relative' }}>
                                    <input type={show ? 'text' : 'password'} className="form-input"
                                           placeholder={key === 'currentPassword' ? 'Enter current password' : key === 'newPassword' ? 'Min 6 characters' : 'Re-enter new password'}
                                           value={pwForm[key]} onChange={e => setPwForm({...pwForm, [key]:e.target.value})}
                                           required style={{ paddingRight:'3rem' }} />
                                    <button type="button" onClick={toggle}
                                            style={{ position:'absolute', right:'0.875rem', top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', fontSize:'1rem', color:'var(--muted)' }}>
                                        {show ? '🙈' : '👁️'}
                                    </button>
                                </div>
                            </div>
                        ))}

                        {/* Password strength indicator */}
                        {pwForm.newPassword && (
                            <div style={{ marginBottom:'1rem' }}>
                                <div style={{ fontSize:'0.72rem', fontWeight:700, color:'var(--muted)', marginBottom:6 }}>Password Strength</div>
                                <div style={{ display:'flex', gap:4 }}>
                                    {[
                                        { test: pwForm.newPassword.length >= 6,              label:'6+ chars' },
                                        { test: /[A-Z]/.test(pwForm.newPassword),            label:'Uppercase' },
                                        { test: /[0-9]/.test(pwForm.newPassword),            label:'Number' },
                                        { test: /[^A-Za-z0-9]/.test(pwForm.newPassword),     label:'Special' },
                                    ].map(({ test, label }) => (
                                        <div key={label} style={{ flex:1, textAlign:'center' }}>
                                            <div style={{ height:4, borderRadius:2, background: test ? '#10B981' : '#E5E7EB', marginBottom:4, transition:'background 0.2s' }} />
                                            <span style={{ fontSize:'0.62rem', color: test ? '#10B981' : 'var(--muted)', fontWeight:600 }}>{label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <button type="submit" className="btn btn-primary" style={{ width:'100%', justifyContent:'center', background:'linear-gradient(135deg,#3D2EAC,#7C5CF6)' }} disabled={pwSaving}>
                            {pwSaving ? <><span className="spinner" style={{ width:18, height:18, borderTopColor:'white', borderColor:'rgba(255,255,255,0.3)' }} /> Changing...</> : '🔑 Change Password'}
                        </button>
                    </form>
                </div>
            )}

            {/* ══════════════════════════════════════════
          TAB 3 — BOOKING HISTORY
      ══════════════════════════════════════════ */}
            {tab === 'bookings' && (
                <div>
                    {/* Stats row */}
                    {bookings.length > 0 && (
                        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'0.75rem', marginBottom:'1.25rem' }}>
                            {['ALL','CONFIRMED','PENDING','CANCELLED'].map(s => {
                                const count = s === 'ALL' ? bookings.length : bookings.filter(b => b.status === s).length
                                const cfg = STATUS_CONFIG[s] || { color:'var(--indigo)', bg:'#EDEAFF', border:'#C4BFF5' }
                                return (
                                    <div key={s} onClick={() => setBookingFilter(s)}
                                         style={{ background: bookingFilter===s ? cfg.bg : 'white', border:`1.5px solid ${bookingFilter===s ? cfg.border : 'var(--border)'}`, borderRadius:14, padding:'0.875rem', textAlign:'center', cursor:'pointer', transition:'all 0.2s' }}>
                                        <div style={{ fontSize:'1.5rem', fontWeight:800, color: cfg.color, fontFamily:'var(--font-display)' }}>{count}</div>
                                        <div style={{ fontSize:'0.65rem', fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.5px', marginTop:2 }}>{s === 'ALL' ? 'Total' : s.charAt(0)+s.slice(1).toLowerCase()}</div>
                                    </div>
                                )
                            })}
                        </div>
                    )}

                    {bookingsLoading ? (
                        <div className="loading-state"><div className="spinner"/> Loading bookings...</div>
                    ) : bookings.length === 0 ? (
                        <div className="empty-state">
                            <span className="emoji">📋</span>
                            <h3>No Bookings Yet</h3>
                            <p style={{ marginBottom:'1.5rem' }}>Browse PGs and book your first room!</p>
                            <button className="btn btn-primary" style={{ background:'linear-gradient(135deg,#3D2EAC,#7C5CF6)' }} onClick={() => navigate('pg-list')}>🔍 Find PGs</button>
                        </div>
                    ) : (
                        <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                            {filteredBookings.length === 0 ? (
                                <div style={{ textAlign:'center', padding:'2rem', color:'var(--muted)', background:'var(--surface)', borderRadius:16 }}>
                                    No {bookingFilter.toLowerCase()} bookings found.
                                </div>
                            ) : filteredBookings.map((b, i) => {
                                const st = STATUS_CONFIG[b.status] || STATUS_CONFIG.PENDING
                                const GRADS = ['linear-gradient(135deg,#3D2EAC,#7C5CF6)','linear-gradient(135deg,#FF6B2B,#FF9B5E)','linear-gradient(135deg,#00B4A6,#26D4C4)','linear-gradient(135deg,#F43F5E,#FB7185)']
                                return (
                                    <div key={b.id} style={{ borderRadius:20, overflow:'hidden', boxShadow:'var(--shadow)', border:'1px solid var(--border)' }}>
                                        {/* Colored top bar */}
                                        <div style={{ background: GRADS[i % GRADS.length], padding:'1rem 1.25rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                                            <div>
                                                <div style={{ color:'white', fontWeight:800, fontSize:'1rem', fontFamily:'var(--font-head)' }}>
                                                    🏠 {b.pgName || 'PG Booking'}
                                                </div>
                                                <div style={{ color:'rgba(255,255,255,0.7)', fontSize:'0.78rem', marginTop:2 }}>
                                                    Booking ID: #{b.id}
                                                </div>
                                            </div>
                                            <span style={{ background: st.bg, color: st.color, border:`1px solid ${st.border}`, padding:'4px 14px', borderRadius:50, fontSize:'0.75rem', fontWeight:700 }}>
                        {st.label}
                      </span>
                                        </div>

                                        {/* Details */}
                                        <div style={{ background:'white', padding:'1rem 1.25rem' }}>
                                            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
                                                {[
                                                    ['📍', 'City',       b.pgCity     || '—'],
                                                    ['🚪', 'Room',       b.roomNumber || '—'],
                                                    ['🛏️', 'Bed',        b.bedNumber  || '—'],
                                                    ['💰', 'Rent',       b.price ? `₹${Number(b.price).toLocaleString()}/mo` : '—'],
                                                    ['📅', 'Booked On',  b.bookingDate ? new Date(b.bookingDate).toLocaleDateString('en-IN') : '—'],
                                                    ['📅', 'Move-in',    b.startDate  ? new Date(b.startDate).toLocaleDateString('en-IN') : '—'],
                                                ].map(([icon, label, value]) => (
                                                    <div key={label} style={{ display:'flex', alignItems:'center', gap:8 }}>
                                                        <span style={{ fontSize:'1rem' }}>{icon}</span>
                                                        <div>
                                                            <div style={{ fontSize:'0.65rem', color:'var(--muted)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.5px' }}>{label}</div>
                                                            <div style={{ fontSize:'0.875rem', fontWeight:600, color:'var(--ink)' }}>{value}</div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Actions */}
                                            <div style={{ display:'flex', gap:'0.5rem', marginTop:'0.875rem', flexWrap:'wrap' }}>
                                                <button className="btn btn-ghost btn-sm" onClick={() => navigate('pg-detail', b.pgId)}>👁 View PG</button>
                                                {b.status === 'CONFIRMED' && (
                                                    <button className="btn btn-danger btn-sm" onClick={() => navigate('my-bookings')}>❌ Cancel</button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}