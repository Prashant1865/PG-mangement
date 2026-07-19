import { useState, useEffect } from 'react'
import { api } from '../api'



export default function PgDetail({ pgId, navigate, user }) {
  const [pg, setPg] = useState(null)
  const [rooms, setRooms] = useState([])
  const [beds, setBeds] = useState({})
  const [reviews, setReviews] = useState([])
  const [amenities, setAmenities] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedBed, setSelectedBed] = useState(null)
  const [expandedRoom, setExpandedRoom] = useState(null)
  const [bookingForm, setBookingForm] = useState({
    fullName: '', phone: '', address: '',
    idProof: '', moveInDate: '', duration: '1'
  })
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingSuccess, setBookingSuccess] = useState(false)
  const [bookingError, setBookingError] = useState('')
  const [reviewForm, setReviewForm] = useState({ comment: '', rating: 5, cleanlinessRating: null, foodRating: null, wifiRating: null, securityRating: null })
  const [reviewLoading, setReviewLoading] = useState(false)
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [hasBookedThisPg, setHasBookedThisPg] = useState(false)
  const [activeImg, setActiveImg] = useState(0)
  const [showBookingModal, setShowBookingModal] = useState(false)



  useEffect(() => {
    if (!pgId) return
    Promise.all([
      api.get('/pg/' + pgId),
      api.get('/room/pg/' + pgId),
      api.get('/review/pg/' + pgId).catch(() => []),
    ]).then(([pgData, roomData, reviewData]) => {
      setPg(pgData)
      setRooms(roomData)
      setReviews(reviewData)

      // Pehle pgData.amenities try karo — agar wahan data hai toh extra API call ki zaroorat nahi
      if (Array.isArray(pgData.amenities) && pgData.amenities.length > 0) {
        const finalAmenities = pgData.amenities
          .map(a => typeof a === 'string' ? a : (a.name || a.amenityName || ''))
          .filter(Boolean)
        setAmenities(finalAmenities)
      } else {
        // Sirf tab fetch karo jab pgData mein amenities nahi hain
        api.get('/pg/' + pgId + '/amenities').catch(() => [])
          .then(amenityData => {
            const finalAmenities = (Array.isArray(amenityData) ? amenityData : [])
              .map(a => typeof a === 'string' ? a : (a.name || a.amenityName || ''))
              .filter(Boolean)
            setAmenities(finalAmenities)
          })
      }
    }).catch(console.error).finally(() => setLoading(false))

    if (user?.id) {
      // booking/user cache se aayega (30s TTL) — fast hoga repeat visits pe
      api.get('/booking/user/' + user.id)
        .then(bookings => {
          const booked = bookings.some(b =>
            (b.pgId === parseInt(pgId) || b.bed?.room?.pg?.id === parseInt(pgId)) &&
            b.status === 'CONFIRMED'
          )
          setHasBookedThisPg(booked)
        })
        .catch(() => setHasBookedThisPg(false))
    }
  }, [pgId])

  const loadBeds = async (roomId) => {
    if (expandedRoom === roomId) { setExpandedRoom(null); return }
    try {
      if (!beds[roomId]) {
        const bedData = await api.get('/bed/room/' + roomId)
        setBeds(prev => ({ ...prev, [roomId]: bedData }))
      }
      setExpandedRoom(roomId)
    } catch {
      setBeds(prev => ({ ...prev, [roomId]: [] }))
      setExpandedRoom(roomId)
    }
  }

  const getMoveOutDate = () => {
    if (!bookingForm.moveInDate) return null
    const d = new Date(bookingForm.moveInDate)
    d.setMonth(d.getMonth() + parseInt(bookingForm.duration))
    return d.toISOString().split('T')[0]
  }

  const getTotalRent = () => {
    if (!pg?.price || !bookingForm.duration) return 0
    return pg.price * parseInt(bookingForm.duration)
  }

  const handleBook = async (e) => {
    e.preventDefault()
    if (!user) { navigate('login'); return }
    if (!selectedBed) { setBookingError('Please select a bed first.'); return }
    if (!bookingForm.fullName.trim()) { setBookingError('Please enter your full name.'); return }
    if (!bookingForm.phone.trim()) { setBookingError('Please enter your phone number.'); return }
    if (!bookingForm.address.trim()) { setBookingError('Please enter your current address.'); return }
    if (!bookingForm.idProof) { setBookingError('Please select an ID proof type.'); return }
    if (!bookingForm.moveInDate) { setBookingError('Please select your move-in date.'); return }

    if (pg?.category?.name) {
      const cat = pg.category.name.trim().toUpperCase()
      const isGirlsPG = cat.includes('GIRL')
      const isBoysPG = cat.includes('BOY')

      if (isGirlsPG || isBoysPG) {
        setBookingLoading(true)
        let genderToCheck = ''
        try {
          const profileData = await api.get('/user/profile')
          genderToCheck = (profileData.gender || '').trim().toUpperCase()
        } catch {
          setBookingError('Could not verify profile. Please try again.')
          setBookingLoading(false)
          return
        } finally {
          setBookingLoading(false)
        }

        if (!genderToCheck) {
          setBookingError('❌ Please update your gender in your profile settings to proceed with the booking.')
          return
        }
        if (isGirlsPG && genderToCheck !== 'FEMALE') {
          setBookingError("❌ This PG is exclusively for female residents. Since your profile is not set to 'Female,' we are unable to process this booking.")
          return
        }
        if (isBoysPG && genderToCheck !== 'MALE') {
          setBookingError("❌ This PG is exclusively for Male residents. Since your profile is not set to 'Male,' we are unable to process this booking.")
          return
        }
      }
    }

    setBookingError(''); setBookingLoading(true)
    try {
      const moveOut = getMoveOutDate()
      await api.post('/booking/create', {
        userId: user.id,
        bedId: selectedBed.id,
        checkInDate: bookingForm.moveInDate,
        checkOutDate: moveOut
      })
      setBookingSuccess(true)
      setHasBookedThisPg(true)
      const updatedBeds = await api.get(
        '/bed/room/' + (selectedBed.room?.id || beds[Object.keys(beds)[0]]?.[0]?.room?.id)
      ).catch(() => null)
      if (updatedBeds) {
        const roomId = Object.keys(beds).find(rid => beds[rid].some(bed => bed.id === selectedBed.id))
        if (roomId) setBeds(prev => ({ ...prev, [roomId]: updatedBeds }))
      }
    } catch (err) {
      setBookingError(err.message || 'Booking failed. Please try again.')
    } finally { setBookingLoading(false) }
  }

  const handleReview = async (e) => {
    e.preventDefault()
    if (!user) { navigate('login'); return }
    setReviewLoading(true)
    try {
      await api.post('/review/create', {
        userId: user.id, pgId: pg.id,
        comment: reviewForm.comment,
        rating: reviewForm.rating,
        cleanlinessRating: reviewForm.cleanlinessRating || null,
        foodRating:        reviewForm.foodRating        || null,
        wifiRating:        reviewForm.wifiRating        || null,
        securityRating:    reviewForm.securityRating    || null,
      })
      const updated = await api.get('/review/pg/' + pgId)
      setReviews(updated)
      setShowReviewForm(false)
      setReviewForm({ comment: '', rating: 5, cleanlinessRating: null, foodRating: null, wifiRating: null, securityRating: null })
    } catch (err) { alert(err.message || 'Failed to submit review.') }
    finally { setReviewLoading(false) }
  }

  if (loading) return <div className="loading-state"><div className="spinner" /> Loading PG details...</div>
  if (!pg) return (
    <div className="empty-state">
      <div className="emoji">404</div>
      <h3>PG not found</h3>
      <button className="btn btn-ghost btn-sm" onClick={() => navigate('pg-list')}>Go back</button>
    </div>
  )

  const moveOutDate = getMoveOutDate()
  const totalRent = getTotalRent()
  const pgImages = Array.isArray(pg.images) && pg.images.length > 0 ? pg.images : []

  const amenityIcons = {
    'meals provided': '🍽️', 'bed & cupboard': '🛏️', 'tv lounge': '📺',
    'dining hall': '🍴', 'wifi internet': '📶', 'parking facility': '🚗',
    'laundry service': '👕', 'house keeping': '🧹', 'cctv security': '📷',
    '24 hrs security guard': '💂', 'power backup': '⚡', 'fully setup kitchen': '🍳',
    'refrigerator': '❄️', 'ro mineral water': '💧', 'gated society': '🏘️',
    'secure entry': '🔐', 'attached bathroom': '🚿', 'ac room': '❄️',
  }
  const getAmenityIcon = (name) => {
    const key = name.toLowerCase()
    for (const [k, v] of Object.entries(amenityIcons)) {
      if (key.includes(k)) return v
    }
    return '✅'
  }

  const mainContent = (
    <div className="page">
      <button className="btn btn-ghost btn-sm" style={{ marginBottom: '1.5rem' }} onClick={() => navigate('pg-list')}>
        ← Back to Listings
      </button>

      <div style={{ maxWidth: '100%' }}>
        <div>

          {/* ── Image Gallery — only shown if admin has uploaded images ── */}
          {pgImages.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ borderRadius: 'var(--radius)', overflow: 'hidden', height: '300px', marginBottom: '0.6rem', position: 'relative', background: '#1A1208' }}>
                <img
                  src={pgImages[activeImg]}
                  alt={'PG image ' + (activeImg + 1)}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'opacity 0.3s' }}
                />

                {/* Category badge */}
                {pg.category && (
                  <span className="badge badge-orange" style={{ position: 'absolute', top: '1rem', left: '1rem' }}>
                    {pg.category.name}
                  </span>
                )}

                {/* Girls Only badge */}
                {pg.category && pg.category.name.toLowerCase().includes('girl') && (
                  <span style={{
                    position: 'absolute', top: '1rem', right: '1rem',
                    background: 'linear-gradient(135deg, #FF6B9D, #C2185B)',
                    color: 'white', padding: '7px 18px', borderRadius: '50px',
                    fontSize: '12px', fontWeight: 800, letterSpacing: '0.5px',
                    boxShadow: '0 4px 16px rgba(194,24,91,0.5)',
                    border: '2px solid rgba(255,255,255,0.35)', backdropFilter: 'blur(8px)',
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                    👩 Girls Only
                  </span>
                )}

                {/* Boys Only badge */}
                {pg.category && pg.category.name.toLowerCase().includes('boy') && (
                  <span style={{
                    position: 'absolute', top: '1rem', right: '1rem',
                    background: 'linear-gradient(135deg, #38BDF8, #1D4ED8)',
                    color: 'white', padding: '7px 18px', borderRadius: '50px',
                    fontSize: '12px', fontWeight: 800, letterSpacing: '0.5px',
                    boxShadow: '0 4px 16px rgba(29,78,216,0.5)',
                    border: '2px solid rgba(255,255,255,0.35)', backdropFilter: 'blur(8px)',
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                    👨 Boys Only
                  </span>
                )}

                {/* Arrows — only if more than 1 image */}
                {pgImages.length > 1 && (
                  <>
                    <button
                      onClick={() => setActiveImg(i => (i - 1 + pgImages.length) % pgImages.length)}
                      style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.45)', color: 'white', border: 'none', borderRadius: '50%', width: '34px', height: '34px', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >‹</button>
                    <button
                      onClick={() => setActiveImg(i => (i + 1) % pgImages.length)}
                      style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.45)', color: 'white', border: 'none', borderRadius: '50%', width: '34px', height: '34px', cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    >›</button>
                    {/* Counter */}
                    <div style={{ position: 'absolute', bottom: '0.75rem', right: '0.75rem', background: 'rgba(0,0,0,0.5)', color: 'white', borderRadius: '20px', padding: '2px 10px', fontSize: '12px' }}>
                      {activeImg + 1} / {pgImages.length}
                    </div>
                  </>
                )}
              </div>

              {/* Thumbnails — only if more than 1 image */}
              {pgImages.length > 1 && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {pgImages.map((img, i) => (
                    <div key={i} onClick={() => setActiveImg(i)}
                      style={{ width: '80px', height: '60px', borderRadius: '8px', overflow: 'hidden', cursor: 'pointer', flexShrink: 0, border: activeImg === i ? '2.5px solid var(--saffron)' : '2.5px solid transparent', opacity: activeImg === i ? 1 : 0.65, transition: 'all 0.2s' }}>
                      <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <h1 style={{ fontSize: '1.85rem', color: 'var(--deep)', marginBottom: '0.5rem' }}>{pg.name}</h1>
          <p style={{ color: 'var(--muted)', marginBottom: '1.25rem' }}>📍 {pg.address}, {pg.city}</p>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
            {[
              ['₹' + (pg.price?.toLocaleString() || '—'), 'per month', 'var(--saffron)'],
              [rooms.length, 'Rooms', 'var(--deep)'],
              [reviews.length, 'Reviews', 'var(--deep)']
            ].map(([val, label, color]) => (
              <div key={label} style={{ background: 'white', borderRadius: 'var(--radius-sm)', padding: '1rem', textAlign: 'center', boxShadow: 'var(--shadow)' }}>
                <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.4rem', fontWeight: 700, color }}>{val}</div>
                <div style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{label}</div>
              </div>
            ))}
          </div>

          {/* ✅ About + Amenities combined */}
          <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>About this PG</h2>
            <p style={{ color: 'var(--muted)', lineHeight: 1.8, marginBottom: amenities.length > 0 ? '1.25rem' : 0 }}>
              {pg.description || 'A well-maintained PG offering comfortable living with all basic amenities.'}
            </p>

            {amenities.length > 0 && (
              <>
                <div style={{ height: '1px', background: 'var(--border)', marginBottom: '1.25rem' }} />
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--deep)', marginBottom: '0.875rem', display: 'flex', alignItems: 'center', gap: 6 }}>
                  ✨ Amenities & Facilities
                  <span style={{ background: '#EDE9FE', color: '#5B21B6', borderRadius: 20, padding: '1px 10px', fontSize: '0.72rem', fontWeight: 700 }}>
                    {amenities.length}
                  </span>
                </h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {amenities.map((a, idx) => (
                    <span key={idx} style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      background: 'linear-gradient(135deg,#EDE9FE,#DDD6FE)',
                      color: '#5B21B6', borderRadius: 20, padding: '6px 14px',
                      fontSize: '13px', fontWeight: 600, border: '1px solid #C4B5FD',
                    }}>
                      <span>{getAmenityIcon(a)}</span>{a}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* ── Rooms & Beds ── */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '1rem', color: 'var(--deep)' }}>Rooms & Beds</h2>
            {rooms.length === 0 ? (
              <div style={{ color: 'var(--muted)', padding: '1.5rem', background: 'var(--warm)', borderRadius: 'var(--radius-sm)', textAlign: 'center', fontSize: '0.9rem' }}>No rooms added yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {rooms.map(room => (
                  <div key={room.id} className="card">
                    <div style={{ padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }} onClick={() => loadBeds(room.id)}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                        <div style={{ width: '38px', height: '38px', background: 'var(--warm)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🚪</div>
                        <div>
                          <div style={{ fontWeight: 600 }}>Room {room.roomNumber}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Cap: {room.capacity} · Avail beds: {room.availableBeds} · ₹{room.price?.toLocaleString()}/mo</div>
                        </div>
                      </div>
                      <span style={{ color: 'var(--saffron)', fontSize: '0.8rem', fontWeight: 600 }}>
                        {expandedRoom === room.id ? '▲ Hide' : '▼ Beds'}
                      </span>
                    </div>

                    {expandedRoom === room.id && (
                      <div style={{ padding: '0.25rem 1.25rem 1.25rem', borderTop: '1px solid var(--border)' }}>
                        {!beds[room.id]
                          ? <div style={{ padding: '1rem', textAlign: 'center' }}><div className="spinner" /></div>
                          : beds[room.id].length === 0
                            ? <p style={{ color: 'var(--muted)', fontSize: '0.875rem', paddingTop: '0.75rem' }}>No beds in this room.</p>
                            : (
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.6rem', paddingTop: '0.75rem' }}>
                                {beds[room.id].map(bed => {
                                  const avail = bed.status === 'AVAILABLE'
                                  const sel = selectedBed?.id === bed.id
                                  return (
                                    <div key={bed.id}
                                      onClick={() => { if (avail) { setSelectedBed(sel ? null : bed); if (!sel) setShowBookingModal(true) } }}
                                      style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', textAlign: 'center', border: `2px solid ${sel ? 'var(--saffron)' : avail ? 'var(--border)' : '#FEE2E2'}`, background: sel ? 'rgba(232,87,26,0.05)' : avail ? 'white' : '#FFF5F5', cursor: avail ? 'pointer' : 'default', transition: 'all 0.15s' }}>
                                      <div style={{ fontSize: '1.3rem' }}>{avail ? '🛏️' : '🚫'}</div>
                                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--deep)' }}>Bed {bed.bedNumber}</div>
                                      <span className={`badge ${avail ? 'badge-success' : 'badge-danger'}`} style={{ fontSize: '0.6rem', marginTop: '0.25rem' }}>{bed.status}</span>
                                      {sel && <div style={{ fontSize: '0.65rem', color: 'var(--saffron)', fontWeight: 700, marginTop: '0.2rem' }}>✓ SELECTED</div>}
                                    </div>
                                  )
                                })}
                              </div>
                            )
                        }
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Reviews ── */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h2 style={{ fontSize: '1.15rem', color: 'var(--deep)' }}>Reviews ({reviews.length})</h2>
              {user && user.role === 'ROLE_USER' && hasBookedThisPg && !showReviewForm && (
                <button className="btn btn-outline btn-sm" onClick={() => setShowReviewForm(true)}>+ Write Review</button>
              )}
              {user && user.role === 'ROLE_USER' && !hasBookedThisPg && (
                <div style={{ fontSize: '12px', color: 'var(--muted)', background: 'var(--warm)', padding: '6px 12px', borderRadius: '50px', border: '1px solid var(--border)' }}>
                  🔒 Book this PG to write a review
                </div>
              )}
            </div>

            {/* ── Rating Summary Card (agar reviews hain) ── */}
            {reviews.length > 0 && (() => {
              const avg = r => reviews.filter(rv => rv[r] != null).length
                ? (reviews.filter(rv => rv[r] != null).reduce((s, rv) => s + rv[r], 0) / reviews.filter(rv => rv[r] != null).length)
                : null
              const overallAvg = (reviews.reduce((s, rv) => s + rv.rating, 0) / reviews.length).toFixed(1)
              const cats = [
                { key: 'cleanlinessRating', label: 'Cleanliness', icon: '🧹' },
                { key: 'foodRating',        label: 'Food',        icon: '🍽️' },
                { key: 'wifiRating',        label: 'WiFi',        icon: '📶' },
                { key: 'securityRating',    label: 'Security',    icon: '🔒' },
              ]
              return (
                <div className="card" style={{ padding: '1.25rem 1.5rem', marginBottom: '1.25rem', background: 'var(--warm)' }}>
                  <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    {/* Big overall score */}
                    <div style={{ textAlign: 'center', minWidth: 72 }}>
                      <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--deep)', lineHeight: 1, fontFamily: 'Syne,sans-serif' }}>{overallAvg}</div>
                      <div style={{ fontSize: '1rem', color: '#F59E0B', marginTop: 2 }}>{'★'.repeat(Math.round(overallAvg))}{'☆'.repeat(5 - Math.round(overallAvg))}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 2 }}>{reviews.length} review{reviews.length !== 1 ? 's' : ''}</div>
                    </div>
                    {/* Breakdown bars */}
                    <div style={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      {cats.map(({ key, label, icon }) => {
                        const val = avg(key)
                        if (val == null) return null
                        const pct = (val / 5) * 100
                        const color = pct >= 80 ? '#10B981' : pct >= 60 ? '#F59E0B' : '#EF4444'
                        return (
                          <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <span style={{ fontSize: '0.8rem', width: 16 }}>{icon}</span>
                            <span style={{ fontSize: '0.78rem', color: 'var(--muted)', width: 72 }}>{label}</span>
                            <div style={{ flex: 1, height: 6, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
                              <div style={{ width: pct + '%', height: '100%', background: color, borderRadius: 99, transition: 'width 0.6s ease' }} />
                            </div>
                            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--deep)', width: 28, textAlign: 'right' }}>{val.toFixed(1)}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>
              )
            })()}

            {/* ── Write Review Form ── */}
            {showReviewForm && user?.role === 'ROLE_USER' && hasBookedThisPg && (() => {
              const StarPicker = ({ label, icon, fieldKey }) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '0.85rem', width: 18 }}>{icon}</span>
                  <span style={{ fontSize: '0.83rem', color: 'var(--muted)', width: 80 }}>{label}</span>
                  <div style={{ display: 'flex', gap: '2px' }}>
                    {[1,2,3,4,5].map(n => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setReviewForm(f => ({ ...f, [fieldKey]: f[fieldKey] === n ? null : n }))}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.3rem', padding: '0 1px', lineHeight: 1,
                          color: reviewForm[fieldKey] >= n ? '#F59E0B' : 'var(--border)',
                          transition: 'color 0.15s' }}
                      >★</button>
                    ))}
                  </div>
                  {reviewForm[fieldKey] && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--muted)', marginLeft: 2 }}>{reviewForm[fieldKey]}/5</span>
                  )}
                </div>
              )
              return (
                <div className="card" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--deep)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.75rem' }}>✍️ Write a Review</div>
                  <form onSubmit={handleReview}>
                    {/* Overall rating */}
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: 700 }}>Overall Rating <span style={{ color: 'red' }}>*</span></label>
                      <div style={{ display: 'flex', gap: '4px', marginBottom: '0.25rem' }}>
                        {[1,2,3,4,5].map(n => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setReviewForm(f => ({ ...f, rating: n }))}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.8rem', padding: '0 2px', lineHeight: 1,
                              color: reviewForm.rating >= n ? '#F59E0B' : 'var(--border)',
                              transition: 'color 0.15s' }}
                          >★</button>
                        ))}
                        <span style={{ fontSize: '0.85rem', color: 'var(--muted)', alignSelf: 'center', marginLeft: 6 }}>
                          {['','Very Poor','Poor','Average','Good','Excellent'][reviewForm.rating]}
                        </span>
                      </div>
                    </div>

                    {/* Category breakdown */}
                    <div className="form-group">
                      <label className="form-label" style={{ fontWeight: 700, marginBottom: '0.5rem', display: 'block' }}>
                        Rate Categories <span style={{ fontWeight: 400, color: 'var(--muted)', fontSize: '0.78rem' }}>(optional)</span>
                      </label>
                      <div style={{ background: 'var(--warm)', borderRadius: 'var(--radius-sm)', padding: '0.25rem 0.75rem' }}>
                        <StarPicker label="Cleanliness" icon="🧹" fieldKey="cleanlinessRating" />
                        <StarPicker label="Food"        icon="🍽️" fieldKey="foodRating" />
                        <StarPicker label="WiFi"        icon="📶" fieldKey="wifiRating" />
                        <StarPicker label="Security"    icon="🔒" fieldKey="securityRating" />
                      </div>
                    </div>

                    {/* Comment */}
                    <div className="form-group">
                      <label className="form-label">Your Experience <span style={{ color: 'red' }}>*</span></label>
                      <textarea
                        className="form-input"
                        rows={3}
                        placeholder="Share your experience — what did you like or dislike?"
                        value={reviewForm.comment}
                        onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })}
                        required
                        style={{ resize: 'vertical' }}
                      />
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <button type="submit" className="btn btn-primary btn-sm" disabled={reviewLoading}>
                        {reviewLoading ? 'Submitting...' : 'Submit Review'}
                      </button>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowReviewForm(false)}>Cancel</button>
                    </div>
                  </form>
                </div>
              )
            })()}

            {/* ── Review Cards ── */}
            {reviews.length === 0 ? (
              <div style={{ color: 'var(--muted)', padding: '2rem', background: 'var(--warm)', borderRadius: 'var(--radius-sm)', textAlign: 'center', fontSize: '0.9rem' }}>No reviews yet. Be the first!</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {reviews.map(review => {
                  const cats = [
                    { key: 'cleanlinessRating', label: 'Cleanliness', icon: '🧹' },
                    { key: 'foodRating',        label: 'Food',        icon: '🍽️' },
                    { key: 'wifiRating',        label: 'WiFi',        icon: '📶' },
                    { key: 'securityRating',    label: 'Security',    icon: '🔒' },
                  ].filter(c => review[c.key] != null)
                  return (
                    <div key={review.id} className="card" style={{ padding: '1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--deep)', fontSize: '0.95rem' }}>{review.user?.name || 'Anonymous'}</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'var(--warm)', borderRadius: '20px', padding: '3px 10px' }}>
                          <span style={{ color: '#F59E0B', fontSize: '0.9rem' }}>★</span>
                          <span style={{ fontWeight: 700, color: 'var(--deep)', fontSize: '0.9rem' }}>{review.rating}/5</span>
                        </div>
                      </div>

                      {/* Category breakdown chips (if present) */}
                      {cats.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.6rem' }}>
                          {cats.map(({ key, label, icon }) => {
                            const val = review[key]
                            const color = val >= 4 ? '#D1FAE5' : val >= 3 ? '#FEF3C7' : '#FEE2E2'
                            const textColor = val >= 4 ? '#065F46' : val >= 3 ? '#92400E' : '#991B1B'
                            return (
                              <span key={key} style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px', background: color, color: textColor }}>
                                {icon} {label} {val}/5
                              </span>
                            )
                          })}
                        </div>
                      )}

                      <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: 0 }}>{review.comment}</p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Bottom Booking Bar ── */}
      {(!user || user.role === 'ROLE_USER') && (
        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
          {bookingSuccess ? (
            <div className="alert alert-success" style={{ maxWidth: 600 }}>
              <strong>🎉 Booking Confirmed!</strong> Your bed has been successfully booked.{' '}
              <span style={{ display: 'block', marginTop: '0.35rem', fontSize: '0.85rem', opacity: 0.85 }}>
                📧 Confirmation email <strong>{user?.email}</strong> par bhej di gayi hai.
              </span>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('my-bookings')} style={{ marginTop: '0.5rem' }}>View My Bookings →</button>
            </div>
          ) : (
            <div className="card" style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', background: 'white' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexShrink: 0 }}>
                <span style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.75rem', fontWeight: 700, color: 'var(--saffron)' }}>₹{pg.price?.toLocaleString()}</span>
                <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>/ month</span>
              </div>
              <div style={{ flex: 1, minWidth: 180 }}>
                {selectedBed ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(232,87,26,0.06)', border: '2px solid rgba(232,87,26,0.25)', borderRadius: 'var(--radius-sm)', padding: '0.6rem 1rem' }}>
                    <span style={{ fontSize: '0.875rem', color: 'var(--saffron)', fontWeight: 600 }}>🛏️ Bed {selectedBed.bedNumber} selected</span>
                    <button onClick={() => setSelectedBed(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '1.2rem', marginLeft: 'auto' }}>×</button>
                  </div>
                ) : (
                  <div style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>☝️ Select a bed from the Rooms section above</div>
                )}
              </div>
              <button
                className="btn btn-primary"
                style={{ flexShrink: 0, padding: '0.75rem 2rem', fontSize: '0.95rem' }}
                disabled={!selectedBed}
                onClick={() => selectedBed && setShowBookingModal(true)}
              >
                {selectedBed ? '📋 Book Now →' : 'Select a Bed First'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )

  // ── Booking Page ──
  if (showBookingModal && selectedBed) {
    const moveOutDate = getMoveOutDate()
    const totalRent = getTotalRent()

    if (bookingSuccess) {
      return (
        <div style={{ minHeight: '100vh', background: 'var(--cream)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
          <div style={{ maxWidth: 520, width: '100%', textAlign: 'center' }}>
            <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'linear-gradient(135deg, #10B981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', margin: '0 auto 1.5rem', boxShadow: '0 12px 40px rgba(16,185,129,0.4)', animation: 'pulse 2s infinite' }}>✅</div>
            <h1 style={{ fontSize: '2rem', color: 'var(--deep)', fontFamily: 'Poppins,sans-serif', marginBottom: '0.5rem' }}>Booking Confirmed!</h1>
            <p style={{ color: 'var(--muted)', fontSize: '1rem', marginBottom: '2rem' }}>🎉 Your bed has been successfully booked!</p>
            <div style={{ background: 'white', borderRadius: 'var(--radius)', padding: '1.5rem', marginBottom: '1.5rem', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', border: '2px solid #D1FAE5', textAlign: 'left' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#059669', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1rem' }}>📋 Booking Summary</div>
              {[
                ['🏠 PG Name', pg.name],
                ['📍 Location', pg.city],
                ['🛏️ Bed', `Bed ${selectedBed.bedNumber}`],
                ['📅 Move-in', bookingForm.moveInDate ? new Date(bookingForm.moveInDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'],
                ['📅 Move-out', moveOutDate ? new Date(moveOutDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'],
                ['💰 Total Rent', `₹${totalRent.toLocaleString()}`],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #F3F4F6', fontSize: '0.9rem' }}>
                  <span style={{ color: 'var(--muted)' }}>{label}</span>
                  <span style={{ fontWeight: 700, color: 'var(--deep)' }}>{val}</span>
                </div>
              ))}
            </div>
            {/* ── Email Confirmation Notice ── */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', background: '#EFF6FF', border: '1.5px solid #BFDBFE', borderRadius: '10px', padding: '1rem 1.25rem', marginBottom: '1.5rem', textAlign: 'left' }}>
              <span style={{ fontSize: '1.25rem', flexShrink: 0 }}>📧</span>
              <div>
                <div style={{ fontWeight: 700, color: '#1E40AF', fontSize: '0.875rem', marginBottom: '2px' }}>Confirmation email sent!</div>
                <div style={{ fontSize: '0.8rem', color: '#3B82F6', lineHeight: 1.5 }}>
                  Your booking details have been sent to your registered email address <strong style={{ color: '#1D4ED8' }}>{user?.email}</strong>
                  Please check your inbox (and also your Spam folder).
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => navigate('my-bookings')} style={{ padding: '0.875rem 2rem', fontSize: '1rem' }}>📋 View My Bookings →</button>
              <button className="btn btn-ghost" onClick={() => { setShowBookingModal(false); setBookingSuccess(false) }}>🏠 Back to PG Page</button>
            </div>
            <p style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--muted)' }}>🔒 Check My Bookings for your Booking ID</p>
          </div>
        </div>
      )
    }

    return (
      <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
        <div style={{ background: 'white', borderBottom: '1px solid var(--border)', padding: '1rem clamp(1rem,5vw,2rem)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowBookingModal(false)}>← Back to PG</button>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--deep)' }}>Complete Your Booking</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>🛏️ Bed {selectedBed.bedNumber} · {pg.name} · ₹{pg.price?.toLocaleString()}/mo</div>
          </div>
        </div>

        <div style={{ maxWidth: 680, margin: '0 auto', padding: 'clamp(1.25rem,4vw,2.5rem) clamp(1rem,4vw,2rem)' }}>
          {bookingError && (
            <div className="alert alert-error">
              {bookingError}
              {(bookingError.includes('Gender') || bookingError.includes('gender')) && (
                <div style={{ marginTop: '8px' }}>
                  <button type="button" onClick={() => navigate('profile')} style={{ background: '#DC2626', color: 'white', border: 'none', borderRadius: '8px', padding: '6px 14px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}>
                    👤 Update Gender in Profile →
                  </button>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleBook}>
            {/* Bed Summary */}
            <div style={{ background: 'linear-gradient(135deg, rgba(232,87,26,0.06), rgba(232,87,26,0.02))', border: '2px solid rgba(232,87,26,0.2)', borderRadius: 'var(--radius)', padding: '1.25rem 1.5rem', marginBottom: '1.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: 48, height: 48, borderRadius: '12px', background: 'rgba(232,87,26,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🛏️</div>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--deep)', fontSize: '1rem' }}>Bed {selectedBed.bedNumber}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{pg.name} · {pg.city}</div>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'Syne, sans-serif', fontSize: '1.5rem', fontWeight: 700, color: 'var(--saffron)' }}>₹{pg.price?.toLocaleString()}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>per month</div>
              </div>
            </div>

            {/* Tenant Details */}
            <div style={{ background: 'white', borderRadius: 'var(--radius)', padding: '1.5rem', marginBottom: '1.25rem', boxShadow: 'var(--shadow)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '1.1rem' }}>👤</span>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--muted)' }}>Tenant Details</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%,220px),1fr))', gap: '0 1rem' }}>
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-input" placeholder="Rahul Sharma" value={bookingForm.fullName} onChange={e => setBookingForm({ ...bookingForm, fullName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number *</label>
                  <input type="tel" className="form-input" placeholder="+91 98765 43210" value={bookingForm.phone} onChange={e => setBookingForm({ ...bookingForm, phone: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Current Address *</label>
                <textarea className="form-input" rows={2} placeholder="Your current address..." value={bookingForm.address} onChange={e => setBookingForm({ ...bookingForm, address: e.target.value })} required style={{ resize: 'none' }} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">ID Proof Type *</label>
                <select className="form-select" value={bookingForm.idProof} onChange={e => setBookingForm({ ...bookingForm, idProof: e.target.value })} required>
                  <option value="">-- Select ID Proof --</option>
                  <option value="Aadhar Card">Aadhar Card</option>
                  <option value="PAN Card">PAN Card</option>
                  <option value="Passport">Passport</option>
                  <option value="Driving License">Driving License</option>
                  <option value="Voter ID">Voter ID</option>
                </select>
              </div>
            </div>

            {/* Move-in Details */}
            <div style={{ background: 'white', borderRadius: 'var(--radius)', padding: '1.5rem', marginBottom: '1.25rem', boxShadow: 'var(--shadow)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1.25rem' }}>
                <span style={{ fontSize: '1.1rem' }}>🏠</span>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--muted)' }}>Move-in Details</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%,200px),1fr))', gap: '0 1rem' }}>
                <div className="form-group">
                  <label className="form-label">Move-in Date *</label>
                  <input type="date" className="form-input" value={bookingForm.moveInDate} min={new Date().toISOString().split('T')[0]} onChange={e => setBookingForm({ ...bookingForm, moveInDate: e.target.value })} required />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label">Stay Duration *</label>
                  <select className="form-select" value={bookingForm.duration} onChange={e => setBookingForm({ ...bookingForm, duration: e.target.value })}>
                    <option value="1">1 Month</option>
                    <option value="2">2 Months</option>
                    <option value="3">3 Months</option>
                    <option value="6">6 Months</option>
                    <option value="12">12 Months</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Booking Summary */}
            {bookingForm.moveInDate && (
              <div style={{ background: 'white', borderRadius: 'var(--radius)', padding: '1.5rem', marginBottom: '1.5rem', boxShadow: 'var(--shadow)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '1.1rem' }}>📋</span>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--muted)' }}>Booking Summary</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    ['Move-in', new Date(bookingForm.moveInDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })],
                    ['Move-out', moveOutDate ? new Date(moveOutDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'],
                    ['Duration', bookingForm.duration + ' Month' + (parseInt(bookingForm.duration) > 1 ? 's' : '')],
                  ].map(([label, val]) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
                      <span style={{ color: 'var(--muted)' }}>{label}</span>
                      <span style={{ fontWeight: 600 }}>{val}</span>
                    </div>
                  ))}
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: '10px', marginTop: '4px', display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontWeight: 700, color: 'var(--deep)', fontSize: '1rem' }}>Total Rent</span>
                    <span style={{ fontWeight: 700, color: 'var(--saffron)', fontSize: '1.15rem' }}>₹{totalRent.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '1rem', fontSize: '1rem', opacity: bookingLoading ? 0.7 : 1 }}
              disabled={bookingLoading}
            >
              {bookingLoading
                ? <><span className="spinner" style={{ width: 20, height: 20 }} />&nbsp;⏳ Please wait... Do not click again</>
                : '✅ Confirm Booking'}
            </button>
            {bookingLoading && (
              <p style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.78rem', color: 'var(--muted)', fontWeight: 600 }}>
                ⏳  "Please wait... don't click again."
              </p>
            )}
            <p style={{ textAlign: 'center', marginTop: '0.875rem', fontSize: '0.78rem', color: 'var(--muted)' }}>
              🔒 Secure booking · Cancel anytime before check-in
            </p>
          </form>
        </div>
      </div>
    )
  }

  return mainContent
}