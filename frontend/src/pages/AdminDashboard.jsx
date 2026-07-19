import { useState, useEffect } from 'react'
import { api } from '../api'

export default function AdminDashboard({ user, navigate }) {
  const [tab, setTab] = useState('overview')
  const [pgs, setPgs] = useState([])
  const [categories, setCategories] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const [selectedPg, setSelectedPg] = useState(null)
  const [pgRooms, setPgRooms] = useState([])
  const [roomsLoading, setRoomsLoading] = useState(false)

  const [modal, setModal] = useState(null)
  const [selectedRoomForBed, setSelectedRoomForBed] = useState(null)
  const [formLoading, setFormLoading] = useState(false)
  const [formError, setFormError] = useState('')
  const [formSuccess, setFormSuccess] = useState('')

  const [pgForm, setPgForm] = useState({ name: '', address: '', city: '', price: '', description: '', categoryId: '', amenities: [] })
  const [pgEditForm, setPgEditForm] = useState({ id: null, name: '', address: '', city: '', price: '', description: '', categoryId: '', amenities: [] })
  const [catForm, setCatForm] = useState('')
  const [roomForm, setRoomForm] = useState({ roomNumber: '', capacity: 2, price: '' })
  const [bedForm, setBedForm] = useState({ bedNumber: '' })
  const [editRoomForm, setEditRoomForm] = useState({ id: null, roomNumber: '', capacity: 2, price: '' })
  const [adminForm, setAdminForm] = useState({ name: '', email: '', phone: '', password: '', role: 'ROLE_ADMIN' })
  const [admins, setAdmins] = useState([])

  // ✅ Charts state
  const [charts, setCharts] = useState(null)
  const [chartsLoading, setChartsLoading] = useState(false)

  // ✅ Users state
  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [userSearch, setUserSearch] = useState('')
  const [userStatusFilter, setUserStatusFilter] = useState('ALL')

  // ── Vacancy Calendar state ─────────────────────────────────────────────
  const [calendarBookings, setCalendarBookings] = useState([])
  const [calendarLoading, setCalendarLoading] = useState(false)
  const [calendarViewMonth, setCalendarViewMonth] = useState(() => {
    const d = new Date(); return { year: d.getFullYear(), month: d.getMonth() }
  })

  // ── Maintenance state ──────────────────────────────────────────────────
  const [maintenanceList, setMaintenanceList] = useState([])
  const [maintenanceLoading, setMaintenanceLoading] = useState(false)
  const [maintenanceFilter, setMaintenanceFilter] = useState('ALL')
  const [selectedMaintenance, setSelectedMaintenance] = useState(null)
  const [maintenanceUpdateForm, setMaintenanceUpdateForm] = useState({ status: '', assignedTo: '', adminNote: '', priority: '' })
  const [maintenanceUpdating, setMaintenanceUpdating] = useState(false)

  const isSuperAdmin = user?.role === 'ROLE_SUPER_ADMIN'

  const [confirmDialog, setConfirmDialog] = useState(null)

  // Complaints
  const [complaints, setComplaints] = useState([])
  const [complaintsLoading, setComplaintsLoading] = useState(false)
  const [replyForm, setReplyForm] = useState({ reply: '', status: 'IN_PROGRESS' })
  const [replyingTo, setReplyingTo] = useState(null)
  const askConfirm = (message, onConfirm) => setConfirmDialog({ message, onConfirm })
  const closeConfirm = () => setConfirmDialog(null)

  // ✅ Amenities state
  const [amenityPg, setAmenityPg] = useState(null)
  const [amenityInput, setAmenityInput] = useState('')
  const [amenityList, setAmenityList] = useState([])
  const [amenityLoading, setAmenityLoading] = useState(false)
  const [amenitySuccess, setAmenitySuccess] = useState('')
  const [amenityError, setAmenityError] = useState('')

  // ── 📸 Image Upload State ──────────────────────────────
  const [imagePg, setImagePg]             = useState(null)
  const [pgImages, setPgImages]           = useState([])
  const [imageLoading, setImageLoading]   = useState(false)
  const [imageUploading, setImageUploading] = useState(false)
  const [imageError, setImageError]       = useState('')
  const [imageSuccess, setImageSuccess]   = useState('')
  const [dragOver, setDragOver]           = useState(false)

  // Predefined common PG amenities
  const COMMON_AMENITIES = [
    '🍽️ Meals Provided', '🛏️ BED & Cupboard', '📚 Study Table', '🌿 Spacious Balcony',
    '📶 WiFi Internet', '🚗 Parking Facility', '👕 Laundry Service', '🧹 House Keeping',
    '📷 CCTV Security', '🔒 24 hrs Security Guard', '📺 TV Lounge', '🍴 Dining Hall',
    '⚡ Power Backup', '🍳 Fully Setup Kitchen', '❄️ Refrigerator', '💧 RO Mineral Water',
    '🏘️ Gated Society', '🔑 Secure Entry', '🛁 Attached Bathroom', '🌡️ AC Room',
  ]

  const fetchCategories = async () => {
    try {
      const catData = await api.get('/category')
      setCategories(Array.isArray(catData) ? catData : [])
    } catch { setCategories([]) }
  }

  const fetchPgs = async () => {
    try {
      // ✅ FIXED: Admin sirf apna PG dekhe — /pg/admin/my-pgs use karo
      // SuperAdmin ke liye /pg (saara data), Admin ke liye sirf unka apna PG
      const isSuper = user?.role === 'ROLE_SUPER_ADMIN'
      const endpoint = isSuper ? '/pg' : '/pg/admin/my-pgs'
      const pgData = await api.get(endpoint)
      setPgs(Array.isArray(pgData) ? pgData : [])
    } catch(e) { console.error('fetchPgs error:', e) }
  }

  const fetchStats = async () => {
    try {
      const statsData = await api.get('/admin/dashboard/stats')
      setStats(statsData)
    } catch { /* ignore */ }
  }

  const fetchAdmins = async () => {
    try {
      const data = await api.get('/api/superadmin/list')
      setAdmins(Array.isArray(data) ? data : [])
    } catch { setAdmins([]) }
  }

  const fetchAll = () => {
    // ✅ FIXED: user prop se role leke endpoint decide karo
    // Agar user null/undefined ho toh kuch mat karo (AdminRoute ne already check kar liya hai)
    if (!user?.role) return
    setLoading(true)
    const isSuper = user.role === 'ROLE_SUPER_ADMIN'
    const pgEndpoint = isSuper ? '/pg' : '/pg/admin/my-pgs'
    Promise.all([
      api.get(pgEndpoint),
      api.get('/category'),
      api.get('/admin/dashboard/stats').catch(() => null),
    ]).then(([pgData, catData, statsData]) => {
      setPgs(Array.isArray(pgData) ? pgData : [])
      setCategories(Array.isArray(catData) ? catData : [])
      setStats(statsData)
    }).catch(console.error).finally(() => setLoading(false))
  }

 useEffect(() => {
   if (!user?.role) return

   fetchAll()

   if (user.role === 'ROLE_SUPER_ADMIN') {
     setTab('superadmin-home')
     fetchAdmins()
   } else {
     setTab('overview')
   }
 }, [user])

  // Charts/data fetch — tab change hone pe, sirf agar data nahi hai
  useEffect(() => {
    if (tab === 'overview' || tab === 'superadmin-home') {
      // Charts sirf tab fetch karo jab nahi hain (cache miss pe automatically refetch hoga)
      if (!charts) {
        setChartsLoading(true)
        api.get('/admin/dashboard/charts')
            .then(data => {
              if (data) {
                data.monthlyBookings = (data.monthlyBookings || []).map(v => isNaN(v) || v == null ? 0 : Number(v))
                data.monthlyRevenue  = (data.monthlyRevenue  || []).map(v => isNaN(v) || v == null ? 0 : Number(v))
                data.bookedBeds    = Number(data.bookedBeds)    || 0
                data.availableBeds = Number(data.availableBeds) || 0
                data.totalBeds     = Number(data.totalBeds)     || 0
              }
              setCharts(data)
            })
            .catch(() => setCharts(null))
            .finally(() => setChartsLoading(false))
      }
    }
    if (tab === 'complaints' && complaints.length === 0) {
      // Sirf pehli baar fetch karo — baad mein cache se aayega
      setComplaintsLoading(true)
      const endpoint = isSuperAdmin ? '/complaint/all' : '/complaint/admin'
      api.get(endpoint)
          .then(data => setComplaints(Array.isArray(data) ? data : []))
          .catch(() => setComplaints([]))
          .finally(() => setComplaintsLoading(false))
    }

    if (tab === 'users' && isSuperAdmin && users.length === 0) {
      setUsersLoading(true)
      api.get('/api/superadmin/users')
          .then(data => setUsers(Array.isArray(data) ? data : []))
          .catch(() => setUsers([]))
          .finally(() => setUsersLoading(false))
    }

    if (tab === 'vacancy-calendar') {
      setCalendarLoading(true)
      const endpoint = isSuperAdmin ? '/booking/admin/calendar' : '/booking/admin/calendar'
      api.get(endpoint)
          .then(data => setCalendarBookings(Array.isArray(data) ? data : []))
          .catch(() => setCalendarBookings([]))
          .finally(() => setCalendarLoading(false))
    }

    if (tab === 'maintenance') {
      setMaintenanceLoading(true)
      const endpoint = isSuperAdmin ? '/maintenance/all' : '/maintenance/admin'
      api.get(endpoint)
          .then(data => setMaintenanceList(Array.isArray(data) ? data : []))
          .catch(() => setMaintenanceList([]))
          .finally(() => setMaintenanceLoading(false))
    }
  }, [tab])

  const loadPgRooms = async (pg) => {
    setSelectedPg(pg); setRoomsLoading(true); setPgRooms([])
    try { const r = await api.get('/room/pg/' + pg.id); setPgRooms(r) }
    catch { setPgRooms([]) } finally { setRoomsLoading(false) }
  }

  const openModal = (type, extra = {}) => {
    setFormError(''); setFormSuccess('')
    if (extra.room) setSelectedRoomForBed(extra.room)
    if (type === 'pg-edit' && extra.id) {
      // SuperAdmin PG edit — pre-fill form
      setPgEditForm({
        id: extra.id,
        name: extra.name || '',
        address: extra.address || '',
        city: extra.city || '',
        price: extra.price || '',
        description: extra.description || '',
        categoryId: extra.category?.id || '',
        amenities: Array.isArray(extra.amenities) ? extra.amenities : [],
      })
      if (categories.length === 0) {
        fetchCategories().then(() => setModal(type))
      } else {
        setModal(type)
      }
      return
    }
    if (type === 'pg' && categories.length === 0) {
      // Sirf tab fetch karo jab categories abhi tak load nahi hui hain
      fetchCategories().then(() => setModal(type))
    } else {
      setModal(type)
    }
  }
  const closeModal = () => { setModal(null); setFormError(''); setFormSuccess('') }

  const cleanError = (err) => {
    try {
      const parsed = JSON.parse(err.message)
      return parsed.message || err.message
    } catch {
      return err.message || 'Something went wrong. Please try again.'
    }
  }

  const submit = async (handler) => {
    setFormLoading(true); setFormError(''); setFormSuccess('')
    try { await handler() }
    catch (err) { setFormError(cleanError(err)) }
    finally { setFormLoading(false) }
  }

  const handleCreatePg = (e) => {
    e.preventDefault()
    submit(async () => {
      await api.post('/pg/admin/create', {
        ...pgForm,
        price: parseFloat(pgForm.price),
        categoryId: parseInt(pgForm.categoryId)
      })
      setPgForm({ name: '', address: '', city: '', price: '', description: '', categoryId: '', amenities: [] })
      setFormSuccess('PG added successfully! ✓')
      fetchPgs()
      fetchStats()
      setTimeout(closeModal, 1000)
    })
  }

  const handleCreateCat = (e) => {
    e.preventDefault()
    submit(async () => {
      await api.post('/category/admin/create', { name: catForm })
      setCatForm('')
      fetchCategories()
      closeModal()
    })
  }

  const openAmenityModal = (pg) => {
    setAmenityPg(pg)
    setAmenityList(Array.isArray(pg.amenities) ? [...pg.amenities] : [])
    setAmenityInput('')
    setAmenitySuccess('')
    setAmenityError('')
    setModal('amenity')
  }

  const togglePredefinedAmenity = (label) => {
    setAmenityList(prev =>
        prev.includes(label) ? prev.filter(a => a !== label) : [...prev, label]
    )
  }

  const addCustomAmenity = () => {
    const val = amenityInput.trim()
    if (!val) return
    if (!amenityList.includes(val)) {
      setAmenityList(prev => [...prev, val])
    }
    setAmenityInput('')
  }

  const removeAmenity = (a) => setAmenityList(prev => prev.filter(x => x !== a))

  const handleSaveAmenities = async () => {
    if (!amenityPg) return
    setAmenityLoading(true)
    setAmenityError('')
    setAmenitySuccess('')
    try {
      await api.put('/pg/admin/amenities/update', { pgId: amenityPg.id, amenities: amenityList })
      setAmenitySuccess('Amenities saved successfully! ✓')
      setPgs(prev => prev.map(p =>
          p.id === amenityPg.id ? { ...p, amenities: amenityList } : p
      ))
      setTimeout(closeModal, 1200)
    } catch (err) {
      setAmenityError(err.message || 'Failed to save amenities')
    } finally {
      setAmenityLoading(false)
    }
  }

  const handleCreateRoom = (e) => {
    e.preventDefault()
    submit(async () => {
      await api.post('/room/create', {
        roomNumber: roomForm.roomNumber,
        capacity: parseInt(roomForm.capacity),
        availableBeds: parseInt(roomForm.capacity),
        price: parseFloat(roomForm.price),
        pgId: selectedPg.id
      })
      setRoomForm({ roomNumber: '', capacity: 2, price: '' })
      setFormSuccess('Room added! ✓')
      loadPgRooms(selectedPg)
      fetchStats()
      setTimeout(closeModal, 1000)
    })
  }

  const handleCreateBed = (e) => {
    e.preventDefault()
    submit(async () => {
      await api.post('/bed/create', { bedNumber: bedForm.bedNumber, roomId: selectedRoomForBed.id })
      setBedForm({ bedNumber: '' })
      setFormSuccess('Bed added! ✓')
      loadPgRooms(selectedPg)
      setTimeout(closeModal, 1200)
    })
  }

  const handleUpdateRoom = (e) => {
    e.preventDefault()
    submit(async () => {
      await api.put('/room/' + editRoomForm.id, {
        roomNumber: editRoomForm.roomNumber,
        capacity: parseInt(editRoomForm.capacity),
        availableBeds: parseInt(editRoomForm.capacity),
        price: parseFloat(editRoomForm.price),
        pgId: selectedPg.id
      })
      setFormSuccess('Room updated! ✓')
      loadPgRooms(selectedPg)
      setTimeout(closeModal, 1000)
    })
  }

  const handleCreateAdmin = (e) => {
    e.preventDefault()
    submit(async () => {
      await api.post('/api/superadmin/create', {
        name: adminForm.name, email: adminForm.email,
        phone: adminForm.phone, password: adminForm.password, role: adminForm.role
      })
      setFormSuccess('Admin created! ✓')
      setAdminForm({ name: '', email: '', phone: '', password: '', role: 'ROLE_ADMIN' })
      fetchAdmins()
      setTimeout(closeModal, 1000)
    })
  }

  const deletePg = (id) => {
    askConfirm('Are you sure you want to delete this PG? This action cannot be undone.', async () => {
      try {
        const endpoint = isSuperAdmin ? `/pg/superadmin/${id}` : `/pg/admin/${id}`
        await api.delete(endpoint)
        fetchPgs()
        fetchStats()
      } catch { }
    })
  }
  const deleteRoom = (id) => {
    askConfirm('Are you sure you want to delete this room?', async () => {
      try { await api.delete('/room/' + id); loadPgRooms(selectedPg) } catch { }
    })
  }
  const deleteBed = (id) => {
    askConfirm('Are you sure you want to delete this bed?', async () => {
      try {
        await api.delete('/bed/' + id)
        loadPgRooms(selectedPg)
      } catch (err) {
        alert(cleanError(err) || 'Failed to delete bed. Please try again.')
      }
    })
  }
  const deleteCat = (id) => {
    askConfirm('Are you sure you want to delete this category?', async () => {
      try { await api.delete('/category/admin/' + id); fetchCategories() } catch { }
    })
  }
  const deleteAdmin = (id) => {
    askConfirm('Are you sure you want to delete this admin?', async () => {
      try {
        await api.delete('/api/superadmin/delete/' + id)
        fetchAdmins()
      } catch (err) {
        alert(cleanError(err) || 'Failed to delete admin.')
      }
    })
  }

  if (!user || !['ROLE_ADMIN', 'ROLE_SUPER_ADMIN'].includes(user.role)) {
    return (
        <div className="empty-state" style={{ paddingTop: '6rem' }}>
          <div className="emoji">🚫</div>
          <h3>Access Denied</h3>
          <p style={{ marginBottom: '1.5rem' }}>Admin access is required.</p>
          <button className="btn btn-ghost" onClick={() => navigate('home')}>Go Home</button>
        </div>
    )
  }

  const adminTabs = [
    ['overview', '📊 Overview'],
    ['pgs', '🏠 PGs'],
    ['pg-images', '📸 Images'],
    ['amenities', '✨ Amenities'],
    ['complaints', '📣 Complaints'],
    ['rooms-beds', '🚪 Rooms & Beds'],
    ['vacancy-calendar', '📅 Calendar'],
    ['maintenance', '🔧 Maintenance'],
  ]

  const superAdminTabs = [
    ['superadmin-home', '👑 Dashboard'],
    ['pgs', '🏠 PGs'],
    ['pg-images', '📸 Images'],
    ['amenities', '✨ Amenities'],
    ['complaints', '📣 Complaints'],
    ['rooms-beds', '🚪 Rooms & Beds'],
    ['categories', '📂 Categories'],
    ['create-admin', '👤 Admins'],
    ['users', '👥 Users'],
    ['vacancy-calendar', '📅 Calendar'],
    ['maintenance', '🔧 Maintenance'],
  ]

  const tabList = isSuperAdmin ? superAdminTabs : adminTabs

  const statItems = stats ? [
    ['🏠', 'Total PGs', stats.totalPg],
    ['👥', 'Total Users', stats.totalUsers],
    ['🚪', 'Total Rooms', stats.totalRooms],
    ['🛏️', 'Total Beds', stats.totalBeds],
    ['📋', 'Total Bookings', stats.totalBookings],
  ] : []

  // ✅ Charts JSX — reusable component
  const ChartsSection = () => {
    if (chartsLoading) return (
        <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--muted)' }}>
          <div className="spinner" style={{ width: 16, height: 16 }} /> Loading analytics...
        </div>
    )
    if (!charts) return null
    return (
        <div style={{ marginTop: '2rem' }}>
          {/* Section heading */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div style={{ width: 4, height: 24, background: 'var(--grad-teal)', borderRadius: 4 }} />
            <h2 style={{ fontSize: '1.1rem', color: 'var(--deep)', fontFamily: 'var(--font-head)', fontWeight: 700 }}>
              Analytics Overview
            </h2>
          </div>

          {/* Top row — Bookings + Revenue */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>

            {/* Monthly Bookings — Bar Chart */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                <div>
                  <p style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>Monthly Bookings</p>
                  <p style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--deep)', fontFamily: 'var(--font-head)' }}>
                    {charts.monthlyBookings?.reduce((a, b) => a + b, 0)}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Last 6 months</p>
                </div>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: '#EFF6FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem' }}>📅</div>
              </div>
              {/* Bar Chart */}
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: 80 }}>
                {charts.monthlyBookings?.map((val, i) => {
                  const max = Math.max(...charts.monthlyBookings, 1)
                  const pct = (val / max) * 100
                  const isLast = i === charts.monthlyBookings.length - 1
                  return (
                      <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                        <span style={{ fontSize: '0.6rem', color: 'var(--muted)', fontWeight: 600 }}>{val}</span>
                        <div style={{
                          width: '100%', height: `${Math.max(pct, 8)}%`,
                          background: isLast ? 'var(--grad-teal)' : '#BFDBFE',
                          borderRadius: '4px 4px 0 0',
                          minHeight: 6,
                          transition: 'height 0.3s ease'
                        }} />
                        <span style={{ fontSize: '0.6rem', color: 'var(--muted)' }}>{charts.monthLabels?.[i]}</span>
                      </div>
                  )
                })}
              </div>
            </div>

            {/* Monthly Revenue — Line Chart */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                <div>
                  <p style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>Total Revenue</p>
                  <p style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--saffron)', fontFamily: 'var(--font-head)' }}>
                    ₹{(charts.monthlyRevenue?.reduce((a, b) => a + b, 0) || 0).toLocaleString()}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Last 6 months</p>
                </div>
                <div style={{ width: 40, height: 40, borderRadius: 12, background: '#FFFBEB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem' }}>💰</div>
              </div>
              {/* SVG Line Chart */}
              <div style={{ height: 80, position: 'relative' }}>
                {(() => {
                  const vals = charts.monthlyRevenue || []
                  const max = Math.max(...vals, 1)
                  const w = 100, h = 70
                  const pts = vals.map((v, i) => {
                    const x = vals.length <= 1 ? w / 2 : (i / (vals.length - 1)) * w
                    const safeV = isNaN(v) ? 0 : v
                    const y = h - (safeV / max) * (h - 10)
                    return `${isNaN(x) ? 0 : x},${isNaN(y) ? h : y}`
                  })
                  const area = `M${pts[0]} ` + pts.slice(1).map(p => `L${p}`).join(' ') + ` L${100},${h} L0,${h} Z`
                  const line = `M${pts[0]} ` + pts.slice(1).map(p => `L${p}`).join(' ')
                  return (
                      <svg viewBox={`0 0 100 ${h}`} style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                        <defs>
                          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.3" />
                            <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path d={area} fill="url(#revGrad)" />
                        <path d={line} fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        {vals.map((v, i) => {
                          const x = vals.length === 1 ? w / 2 : (i / (vals.length - 1)) * w
                          const y = h - (v / max) * (h - 10)
                          return <circle key={i} cx={x} cy={y} r="3" fill="#F59E0B" stroke="white" strokeWidth="1.5" />
                        })}
                      </svg>
                  )
                })()}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                  {charts.monthLabels?.map((m, i) => (
                      <span key={i} style={{ fontSize: '0.6rem', color: 'var(--muted)' }}>{m}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom row — Occupancy Donut */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
              <div>
                <p style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>Bed Occupancy Rate</p>
                <p style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--deep)', fontFamily: 'var(--font-head)' }}>
                  {charts.totalBeds > 0 ? Math.round((charts.bookedBeds / charts.totalBeds) * 100) : 0}%
                </p>
                <p style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                  {charts.bookedBeds} booked · {charts.availableBeds} available · {charts.totalBeds} total
                </p>
              </div>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: '#F0FDF4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem' }}>🛏️</div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
              {/* Donut Chart */}
              {(() => {
                const total = charts.totalBeds || 1
                const booked = charts.bookedBeds || 0
                const available = charts.availableBeds || 0
                const r = 40, cx = 50, cy = 50
                const circ = 2 * Math.PI * r
                const bookedArc = (booked / total) * circ
                const availArc = (available / total) * circ
                const pct = total > 0 ? Math.round((booked / total) * 100) : 0
                return (
                    <div style={{ position: 'relative', width: 100, height: 100, flexShrink: 0 }}>
                      <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#F3F4F6" strokeWidth="14" />
                        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#D1FAE5" strokeWidth="14"
                                strokeDasharray={`${availArc} ${circ - availArc}`}
                                strokeDashoffset={-bookedArc}
                                strokeLinecap="round" />
                        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#F97316" strokeWidth="14"
                                strokeDasharray={`${bookedArc} ${circ - bookedArc}`}
                                strokeLinecap="round" />
                      </svg>
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--deep)' }}>{pct}%</span>
                      </div>
                    </div>
                )
              })()}

              {/* Legend + Progress Bars */}
              <div style={{ flex: 1 }}>
                {[
                  { label: 'Booked', val: charts.bookedBeds, total: charts.totalBeds, color: '#F97316' },
                  { label: 'Available', val: charts.availableBeds, total: charts.totalBeds, color: '#10B981' },
                ].map(({ label, val, total, color }) => (
                    <div key={label} style={{ marginBottom: '0.875rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <div style={{ width: 10, height: 10, borderRadius: '50%', background: color }} />
                          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--deep)' }}>{label}</span>
                        </div>
                        <span style={{ fontSize: '0.8rem', fontWeight: 800, color }}>
                      {val} <span style={{ color: 'var(--muted)', fontWeight: 400 }}>/ {total}</span>
                    </span>
                      </div>
                      <div style={{ height: 8, background: '#F3F4F6', borderRadius: 50, overflow: 'hidden' }}>
                        <div style={{
                          height: '100%',
                          width: `${total > 0 ? (val / total) * 100 : 0}%`,
                          background: color,
                          borderRadius: 50,
                          transition: 'width 0.6s ease'
                        }} />
                      </div>
                    </div>
                ))}
              </div>
            </div>
          </div>
        </div>
    )
  }

  return (
      <div className="page">

        {/* Header */}
        {isSuperAdmin ? (
            <div style={{ background: 'linear-gradient(135deg, #0F0A04 0%, #2A1608 60%, #0F0A04 100%)', borderRadius: 'var(--radius)', padding: '2rem', marginBottom: '2rem', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(ellipse at 80% 50%, rgba(232,87,26,0.15) 0%, transparent 60%)', pointerEvents: 'none' }} />
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <div style={{ background: 'rgba(255,215,0,0.15)', border: '1px solid rgba(255,215,0,0.3)', borderRadius: '8px', padding: '4px 12px', fontSize: '11px', fontWeight: 700, color: '#FFD700', letterSpacing: '1px' }}>
                      👑 SUPER ADMIN
                    </div>
                  </div>
                  <h1 style={{ fontSize: '1.6rem', color: 'white',fontFamily: 'var(--font-head)', marginBottom: '4px' }}>Super Admin Control Panel</h1>
                  <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>
                    Full system access — Welcome, <strong style={{ color: 'rgba(255,255,255,0.8)' }}>{user.name}</strong>
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button className="btn btn-primary btn-sm" onClick={() => openModal('pg')}>+ Add PG</button>
                  <button onClick={() => openModal('admin')} style={{ background: 'rgba(255,215,0,0.1)', border: '1px solid rgba(255,215,0,0.3)', color: '#FFD700', padding: '7px 16px', borderRadius: '50px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}>
                    + Create Admin
                  </button>
                </div>
              </div>
            </div>
        ) : (
            <div style={{ background: 'linear-gradient(135deg,#1E0A4A 0%,#3D2EAC 50%,#1A1040 100%)', borderRadius: 'var(--radius)', padding: '2rem', marginBottom: '2rem', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position:'absolute',inset:0,backgroundImage:'radial-gradient(ellipse at 80% 50%,rgba(255,107,43,0.18) 0%,transparent 60%)',pointerEvents:'none' }} />
              <div style={{ position:'absolute',top:'-60px',right:'-60px',width:200,height:200,background:'rgba(124,92,246,0.3)',borderRadius:'50%',filter:'blur(60px)',pointerEvents:'none' }} />
              <div style={{ position:'absolute',inset:0,backgroundImage:'radial-gradient(rgba(255,255,255,0.04) 1px,transparent 1px)',backgroundSize:'24px 24px',pointerEvents:'none' }} />
              <div style={{ position:'relative', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'1rem' }}>
                <div>
                  <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'8px' }}>
                    <div style={{ background:'rgba(99,170,255,0.2)', border:'1px solid rgba(99,170,255,0.4)', borderRadius:'8px', padding:'4px 12px', fontSize:'11px', fontWeight:700, color:'#93C5FD', letterSpacing:'1.5px' }}>
                      🛡️ ADMIN
                    </div>
                  </div>
                  <h1 style={{ fontSize:'1.6rem', color:'white', marginBottom:'4px', fontFamily:'var(--font-display)', letterSpacing:'-0.5px' }}> Dashboard</h1>
                  <p style={{ color:'rgba(255,255,255,0.55)', fontSize:'13px' }}>
                    Welcome, <strong style={{ color:'rgba(255,255,255,0.85)' }}>{user.name}</strong>
                  </p>
                </div>
                <button className="btn btn-primary btn-sm" style={{ background:'linear-gradient(135deg,#FF6B2B,#FF9B5E)', boxShadow:'0 4px 16px rgba(255,107,43,0.5)' }} onClick={() => openModal('pg')}>+ Add New PG</button>
              </div>
            </div>
        )}

        {/* Stats — Colorful Glassmorphism Cards */}
        {!loading && statItems.length > 0 && (() => {
          const CARD_STYLES = [
            { grad: 'linear-gradient(135deg,#FF6B2B,#FF9B5E)', shadow: 'rgba(255,107,43,0.45)', text: '#fff' },
            { grad: 'linear-gradient(135deg,#3D2EAC,#7C5CF6)', shadow: 'rgba(61,46,172,0.45)', text: '#fff' },
            { grad: 'linear-gradient(135deg,#00B4A6,#26D4C4)', shadow: 'rgba(0,180,166,0.45)', text: '#fff' },
            { grad: 'linear-gradient(135deg,#F43F5E,#FB7185)', shadow: 'rgba(244,63,94,0.45)', text: '#fff' },
            { grad: 'linear-gradient(135deg,#F59E0B,#FBBF24)', shadow: 'rgba(245,158,11,0.45)', text: '#fff' },
          ]
          const filtered = isSuperAdmin ? statItems : statItems.filter(([, l]) => ['Total PGs', 'Total Rooms', 'Total Beds', 'Total Bookings'].includes(l))
          return (
              <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                {filtered.map(([icon, label, val], i) => {
                  const s = CARD_STYLES[i % CARD_STYLES.length]
                  return (
                      <div key={label} style={{
                        background: s.grad,
                        borderRadius: 20,
                        padding: '1.5rem',
                        boxShadow: `0 8px 32px ${s.shadow}`,
                        position: 'relative',
                        overflow: 'hidden',
                        transition: 'all 0.25s',
                        cursor: 'default',
                      }}
                           onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'; e.currentTarget.style.boxShadow = `0 16px 48px ${s.shadow}` }}
                           onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = `0 8px 32px ${s.shadow}` }}
                      >
                        <div style={{ position:'absolute',top:0,left:0,right:0,height:'50%',background:'rgba(255,255,255,0.12)',borderRadius:'20px 20px 60% 60%',pointerEvents:'none' }} />
                        <div style={{ position:'absolute',bottom:-10,right:-10,fontSize:'5rem',opacity:0.15,pointerEvents:'none',lineHeight:1 }}>{icon}</div>
                        <div style={{ position:'relative' }}>
                          <div style={{ fontSize:'2rem',marginBottom:'0.6rem' }}>{icon}</div>
                          <div style={{ fontSize:'0.68rem',fontWeight:800,textTransform:'uppercase',letterSpacing:'1.5px',color:'rgba(255,255,255,0.75)',marginBottom:'0.3rem' }}>{label}</div>
                          <div style={{ fontSize:'2.4rem',fontWeight:800,color:'#fff',lineHeight:1,fontFamily:'var(--font-display)' }}>{val ?? '—'}</div>
                        </div>
                      </div>
                  )
                })}
              </div>
          )
        })()}

        {/* Tabs — Colorful */}
        <div style={{ display:'flex', gap:'0.35rem', marginBottom:'1.75rem', background: isSuperAdmin ? 'rgba(15,8,30,0.06)' : 'rgba(61,46,172,0.06)', borderRadius:16, padding:'0.35rem', overflowX:'auto', scrollbarWidth:'none', border:`1px solid ${isSuperAdmin ? 'rgba(232,87,26,0.15)' : 'rgba(61,46,172,0.15)'}`, flexWrap:'wrap' }}>
          {tabList.map(([t, label]) => (
              <button key={t} onClick={() => setTab(t)} style={{
                padding:'0.55rem 1.1rem', borderRadius:10, fontSize:'0.85rem', fontWeight: tab===t ? 700 : 600,
                cursor:'pointer', border:'none', fontFamily:'var(--font-body)', whiteSpace:'nowrap', transition:'all 0.2s',
                background: tab===t ? (isSuperAdmin ? 'linear-gradient(135deg,#FF6B2B,#FF9B5E)' : 'linear-gradient(135deg,#3D2EAC,#7C5CF6)') : 'transparent',
                color: tab===t ? 'white' : 'var(--muted)',
                boxShadow: tab===t ? (isSuperAdmin ? '0 4px 14px rgba(255,107,43,0.4)' : '0 4px 14px rgba(61,46,172,0.35)') : 'none',
                transform: tab===t ? 'scale(1.02)' : 'none',
              }}>{label}</button>
          ))}
        </div>

        {/* SUPERADMIN HOME */}
        {tab === 'superadmin-home' && isSuperAdmin && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                {[
                  ['🏠', 'Manage PGs',       'Add, edit, delete PG listings',        'pgs',           'linear-gradient(135deg,#FF6B2B,#FF9B5E)', 'rgba(255,107,43,0.4)'],
                  ['🚪', 'Rooms & Beds',      'Manage rooms and bed availability',     'rooms-beds',    'linear-gradient(135deg,#3D2EAC,#7C5CF6)', 'rgba(61,46,172,0.4)'],
                  ['📂', 'Categories',        'Organise PG categories',               'categories',    'linear-gradient(135deg,#00B4A6,#26D4C4)', 'rgba(0,180,166,0.4)'],
                  ['👤', 'Admin Users',       'Create and manage admins',             'create-admin',  'linear-gradient(135deg,#F59E0B,#FBBF24)', 'rgba(245,158,11,0.4)'],
                  ['👥', 'User Management',   'View, block or unblock users',         'users',         'linear-gradient(135deg,#F43F5E,#FB7185)', 'rgba(244,63,94,0.4)'],
                ].map(([icon, title, desc, targetTab, grad, shadow]) => (
                    <div key={title} onClick={() => setTab(targetTab)}
                         style={{ background: grad, borderRadius: 20, padding: '1.5rem', cursor: 'pointer', transition: 'all 0.22s', boxShadow: `0 6px 24px ${shadow}`, position:'relative', overflow:'hidden' }}
                         onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'; e.currentTarget.style.boxShadow = `0 14px 40px ${shadow}` }}
                         onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = `0 6px 24px ${shadow}` }}>
                      <div style={{ position:'absolute',top:0,left:0,right:0,height:'50%',background:'rgba(255,255,255,0.1)',borderRadius:'20px 20px 60% 60%',pointerEvents:'none' }} />
                      <div style={{ position:'absolute',bottom:-8,right:-8,fontSize:'4rem',opacity:0.15,lineHeight:1 }}>{icon}</div>
                      <div style={{ position:'relative' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '10px' }}>{icon}</div>
                        <div style={{ fontWeight: 800, color: 'white', marginBottom: '4px', fontSize: '1rem', fontFamily:'var(--font-head)' }}>{title}</div>
                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>{desc}</div>
                      </div>
                    </div>
                ))}
              </div>

              {/* Recent PGs Table */}
              <div style={{ background: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden', marginBottom: '0' }}>
                <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1rem', color: 'var(--deep)' }}>Recent PG Listings</h3>
                  <button className="btn btn-primary btn-sm" onClick={() => openModal('pg')}>+ Add PG</button>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{ background: 'var(--warm)' }}>
                  <tr>
                    <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Name</th>
                    <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>City</th>
                    <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Price</th>
                    <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Category</th>
                    <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Actions</th>
                  </tr>
                  </thead>
                  <tbody>
                  {pgs.slice(0, 5).map(pg => (
                      <tr key={pg.id} style={{ borderTop: '1px solid var(--border)' }}>
                        <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--deep)' }}>{pg.name}</td>
                        <td style={{ padding: '12px 16px', color: 'var(--muted)', fontSize: '13px' }}>{pg.city}</td>
                        <td style={{ padding: '12px 16px', color: 'var(--saffron)', fontWeight: 700 }}>₹{pg.price?.toLocaleString()}</td>
                        <td style={{ padding: '12px 16px' }}>{pg.category ? <span className="badge badge-orange">{pg.category.name}</span> : <span style={{ color: 'var(--muted)' }}>—</span>}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button className="btn btn-ghost btn-sm" onClick={() => navigate('pg-detail', pg.id)}>View</button>
                            <button className="btn btn-danger btn-sm" onClick={() => deletePg(pg.id)}>Del</button>
                          </div>
                        </td>
                      </tr>
                  ))}
                  </tbody>
                </table>
                {pgs.length > 5 && (
                    <div style={{ padding: '12px 16px', textAlign: 'center', borderTop: '1px solid var(--border)' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setTab('pgs')}>View all {pgs.length} PGs →</button>
                    </div>
                )}
              </div>

              {/* ✅ Charts */}
              <ChartsSection />
            </div>
        )}

        {/* ADMIN OVERVIEW */}
        {tab === 'overview' && !isSuperAdmin && (
            <div>

              {/* ✅ Platform Performance · This Week */}
              {stats && (
                <div style={{ marginBottom: '2rem' }}>
                  {/* Section heading */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                    <div style={{ width: 4, height: 22, background: 'linear-gradient(135deg,#3D2EAC,#7C5CF6)', borderRadius: 4 }} />
                    <h2 style={{ fontSize: '1rem', color: 'var(--deep)', fontFamily: 'var(--font-head)', fontWeight: 700 }}>
                      Platform Performance · This Week
                    </h2>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>

                    {/* PG Listings */}
                    <div style={{
                      background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)',
                      border: '1.5px solid #A7F3D0',
                      borderRadius: 16,
                      padding: '1.25rem 1.5rem',
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      cursor: 'default',
                    }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(16,185,129,0.2)' }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
                    >
                      <div style={{ position: 'absolute', bottom: -8, right: -8, fontSize: '4rem', opacity: 0.12, lineHeight: 1, pointerEvents: 'none' }}>🏠</div>
                      <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🏠</div>
                      <div style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.2px', color: '#065F46', marginBottom: '0.3rem' }}>
                        PG Listings
                      </div>
                      <div style={{ fontSize: '2rem', fontWeight: 800, color: '#065F46', lineHeight: 1, fontFamily: 'var(--font-head)' }}>
                        {stats.totalPg ?? '—'}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#10B981', marginTop: '0.4rem', fontWeight: 600 }}>
                        Active listings
                      </div>
                    </div>

                    {/* Happy Tenants */}
                    <div style={{
                      background: 'linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)',
                      border: '1.5px solid #BFDBFE',
                      borderRadius: 16,
                      padding: '1.25rem 1.5rem',
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      cursor: 'default',
                    }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(59,130,246,0.2)' }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
                    >
                      <div style={{ position: 'absolute', bottom: -8, right: -8, fontSize: '4rem', opacity: 0.12, lineHeight: 1, pointerEvents: 'none' }}>😊</div>
                      <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>😊</div>
                      <div style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.2px', color: '#1E40AF', marginBottom: '0.3rem' }}>
                        Happy Tenants
                      </div>
                      <div style={{ fontSize: '2rem', fontWeight: 800, color: '#1E40AF', lineHeight: 1, fontFamily: 'var(--font-head)' }}>
                        {stats.happyTenants != null ? `${stats.happyTenants}%` : '—'}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#3B82F6', marginTop: '0.4rem', fontWeight: 600 }}>
                        Satisfaction rate
                      </div>
                    </div>

                    {/* Weekly Bookings */}
                    <div style={{
                      background: 'linear-gradient(135deg, #FFF1F2 0%, #FFE4E6 100%)',
                      border: '1.5px solid #FECDD3',
                      borderRadius: 16,
                      padding: '1.25rem 1.5rem',
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      cursor: 'default',
                    }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(244,63,94,0.2)' }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none' }}
                    >
                      <div style={{ position: 'absolute', bottom: -8, right: -8, fontSize: '4rem', opacity: 0.12, lineHeight: 1, pointerEvents: 'none' }}>📋</div>
                      <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📋</div>
                      <div style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.2px', color: '#9F1239', marginBottom: '0.3rem' }}>
                        Total Bookings
                      </div>
                      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 800, color: '#9F1239', lineHeight: 1, fontFamily: 'var(--font-head)' }}>
                          {stats.weeklyBookings ?? stats.totalBookings ?? '—'}
                        </div>
                        {stats.bookingChange != null && (
                          <div style={{
                            marginBottom: '0.2rem',
                            padding: '2px 8px',
                            borderRadius: 20,
                            fontSize: '0.72rem',
                            fontWeight: 800,
                            background: stats.bookingChange >= 0 ? '#DCFCE7' : '#FEE2E2',
                            color: stats.bookingChange >= 0 ? '#166534' : '#991B1B',
                            border: `1px solid ${stats.bookingChange >= 0 ? '#BBF7D0' : '#FECACA'}`,
                          }}>
                            {stats.bookingChange >= 0 ? `↑ ${stats.bookingChange}%` : `↓ ${Math.abs(stats.bookingChange)}%`}
                          </div>
                        )}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#F43F5E', marginTop: '0.4rem', fontWeight: 600 }}>
                        This week
                      </div>
                    </div>

                  </div>
                </div>
              )}

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                {[
                  ['➕', 'Create New PG',       'Add a new PG listing',           'pgs',       'linear-gradient(135deg,#FF6B2B,#FF9B5E)', 'rgba(255,107,43,0.4)'],
                  ['📸', 'Upload PG Images',     'Add photos to your PG listings', 'pg-images', 'linear-gradient(135deg,#EC4899,#F472B6)', 'rgba(236,72,153,0.4)'],
                  ['✨', 'Manage Amenities',     'Add facilities to your PGs',     'amenities', 'linear-gradient(135deg,#7C3AED,#A78BFA)', 'rgba(124,58,237,0.4)'],
                  ['🚪', 'Manage Rooms & Beds',  'View and manage room availability','rooms-beds','linear-gradient(135deg,#3D2EAC,#7C5CF6)','rgba(61,46,172,0.4)'],
                  ['🏠', 'Browse PG Listings',   'View all PG listings',           null,        'linear-gradient(135deg,#00B4A6,#26D4C4)', 'rgba(0,180,166,0.4)'],
                ].map(([icon, title, desc, targetTab, grad, shadow]) => (
                    <div key={title} onClick={() => targetTab ? setTab(targetTab) : navigate('pg-list')}
                         style={{ background: grad, borderRadius: 20, padding: '1.5rem', cursor: 'pointer', transition: 'all 0.22s', boxShadow: `0 6px 24px ${shadow}`, position:'relative', overflow:'hidden' }}
                         onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)'; e.currentTarget.style.boxShadow = `0 14px 40px ${shadow}` }}
                         onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = `0 6px 24px ${shadow}` }}>
                      <div style={{ position:'absolute',top:0,left:0,right:0,height:'50%',background:'rgba(255,255,255,0.1)',borderRadius:'20px 20px 60% 60%',pointerEvents:'none' }} />
                      <div style={{ position:'absolute',bottom:-8,right:-8,fontSize:'4rem',opacity:0.15,lineHeight:1 }}>{icon}</div>
                      <div style={{ position:'relative' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '10px' }}>{icon}</div>
                        <div style={{ fontWeight: 800, color: 'white', marginBottom: '4px', fontSize: '1rem', fontFamily:'var(--font-head)' }}>{title}</div>
                        <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>{desc}</div>
                      </div>
                    </div>
                ))}
              </div>
              <div style={{ background: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '1rem', color: 'var(--deep)' }}>PG Listings</h3>
                    <p style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>Manage your PG listings</p>
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => openModal('pg')}>+ Add PG</button>
                </div>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{ background: '#EFF6FF' }}>
                  <tr>
                    <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: '#1E40AF', textTransform: 'uppercase' }}>Name</th>
                    <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: '#1E40AF', textTransform: 'uppercase' }}>City</th>
                    <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: '#1E40AF', textTransform: 'uppercase' }}>Price</th>
                    <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: '#1E40AF', textTransform: 'uppercase' }}>Action</th>
                  </tr>
                  </thead>
                  <tbody>
                  {pgs.map(pg => (
                      <tr key={pg.id} style={{ borderTop: '1px solid var(--border)' }}>
                        <td style={{ padding: '12px 16px', fontWeight: 600 }}>{pg.name}</td>
                        <td style={{ padding: '12px 16px', color: 'var(--muted)', fontSize: '13px' }}>{pg.city}</td>
                        <td style={{ padding: '12px 16px', color: '#1E40AF', fontWeight: 700 }}>₹{pg.price?.toLocaleString()}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <button className="btn btn-ghost btn-sm" onClick={() => navigate('pg-detail', pg.id)}>View →</button>
                        </td>
                      </tr>
                  ))}
                  </tbody>
                </table>
              </div>

              {/* ✅ Charts for Admin too */}
              <ChartsSection />

              {/* ✅ Amenities Summary */}
              {pgs.length > 0 && (
                  <div style={{ marginTop: '2rem', background: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                    <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <h3 style={{ fontSize: '1rem', color: 'var(--deep)' }}>✨ PG Amenities Overview</h3>
                        <p style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>View and manage your PG's amenities here</p>
                      </div>
                      <button className="btn btn-primary btn-sm" style={{ background: 'linear-gradient(135deg,#7C3AED,#A78BFA)' }} onClick={() => setTab('amenities')}>Manage All →</button>
                    </div>
                    <div style={{ padding: '1rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      {pgs.map(pg => {
                        const ams = Array.isArray(pg.amenities) ? pg.amenities : []
                        return (
                            <div key={pg.id} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                              <span style={{ fontWeight: 700, color: 'var(--deep)', minWidth: 120, fontSize: '0.875rem' }}>🏠 {pg.name}</span>
                              {ams.length === 0
                                  ? <span style={{ fontSize: '12px', color: 'var(--muted)', fontStyle: 'italic' }}>No amenities added yet</span>
                                  : ams.map(a => (
                                      <span key={a} style={{ background: '#EDE9FE', color: '#6D28D9', borderRadius: 20, padding: '3px 10px', fontSize: '12px', fontWeight: 600 }}>{a}</span>
                                  ))
                              }
                              <button className="btn btn-ghost btn-sm" style={{ marginLeft: 'auto', fontSize: '12px' }} onClick={() => openAmenityModal(pg)}>✏️ Edit</button>
                            </div>
                        )
                      })}
                    </div>
                  </div>
              )}
            </div>
        )}

        {/* PG TAB — SuperAdmin */}
        {tab === 'pgs' && isSuperAdmin && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.2rem', color: 'var(--deep)' }}>PG Listings ({pgs.length})</h2>
                <button className="btn btn-primary btn-sm" onClick={() => openModal('pg')}>+ Add New PG</button>
              </div>
              {loading ? <div className="loading-state"><div className="spinner" /></div> :
                  pgs.length === 0 ? <div className="empty-state"><div className="emoji">🏠</div><h3>No PGs yet</h3></div> : (
                      <div className="grid-2">
                        {pgs.map(pg => (
                            <div key={pg.id} className="card" style={{ padding: '1.25rem' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                                <div style={{ flex: 1 }}>
                                  <h3 style={{ fontSize: '1rem', color: 'var(--deep)', marginBottom: '0.3rem' }}>{pg.name}</h3>
                                  <p style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>📍 {pg.address}, {pg.city}</p>
                                  {pg.category && <span className="badge badge-orange" style={{ marginTop: '0.5rem', display: 'inline-block' }}>{pg.category.name}</span>}
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                  <div style={{ color: 'var(--saffron)', fontWeight: 700 }}>₹{pg.price?.toLocaleString()}</div>
                                  <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>/bed</div>
                                </div>
                              </div>
                              {pg.description && <p style={{ color: 'var(--muted)', fontSize: '0.8rem', margin: '0.75rem 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{pg.description}</p>}
                              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
                                <button className="btn btn-ghost btn-sm" onClick={() => navigate('pg-detail', pg.id)}>👁 View</button>
                                <button className="btn btn-outline btn-sm" onClick={() => { loadPgRooms(pg); setTab('rooms-beds') }}>🚪 Rooms</button>
                                <button
                                  className="btn btn-sm"
                                  style={{ background:'linear-gradient(135deg,#3D2EAC,#7C5CF6)', color:'white', border:'none', boxShadow:'0 2px 8px rgba(61,46,172,0.35)' }}
                                  onClick={() => openModal('pg-edit', pg)}
                                >✏️ Edit</button>
                                <button
                                  className="btn btn-sm"
                                  style={{ background:'linear-gradient(135deg,#EC4899,#F472B6)', color:'white', border:'none', boxShadow:'0 2px 8px rgba(236,72,153,0.35)' }}
                                  onClick={() => { setImagePg(pg); setPgImages(Array.isArray(pg.images) ? pg.images : []); setImageError(''); setImageSuccess(''); setTab('pg-images') }}
                                >📸 Images {Array.isArray(pg.images) && pg.images.length > 0 ? `(${pg.images.length})` : ''}</button>
                                <button className="btn btn-danger btn-sm" onClick={() => deletePg(pg.id)}>🗑 Delete</button>
                              </div>
                            </div>
                        ))}
                      </div>
                  )}
            </div>
        )}

        {/* PG TAB — Admin */}
        {tab === 'pgs' && !isSuperAdmin && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.2rem', color: 'var(--deep)' }}>PG Listings ({pgs.length})</h2>
                <button className="btn btn-primary btn-sm" onClick={() => openModal('pg')}>+ Add New PG</button>
              </div>
              {loading ? <div className="loading-state"><div className="spinner" /></div> :
                  pgs.length === 0 ? <div className="empty-state"><div className="emoji">🏠</div><h3>No PGs yet</h3></div> : (
                      <div className="grid-2">
                        {pgs.map(pg => (
                            <div key={pg.id} className="card" style={{ padding: '1.25rem' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                                <div style={{ flex: 1 }}>
                                  <h3 style={{ fontSize: '1rem', color: 'var(--deep)', marginBottom: '0.3rem' }}>{pg.name}</h3>
                                  <p style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>📍 {pg.address}, {pg.city}</p>
                                  {pg.category && <span className="badge badge-orange" style={{ marginTop: '0.5rem', display: 'inline-block' }}>{pg.category.name}</span>}
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                  <div style={{ color: 'var(--saffron)', fontWeight: 700 }}>₹{pg.price?.toLocaleString()}</div>
                                  <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>/bed</div>
                                </div>
                              </div>
                              {pg.description && <p style={{ color: 'var(--muted)', fontSize: '0.8rem', margin: '0.75rem 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{pg.description}</p>}
                              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.75rem' }}>
                                <button className="btn btn-ghost btn-sm" onClick={() => navigate('pg-detail', pg.id)}>👁 View</button>
                                <button className="btn btn-outline btn-sm" onClick={() => { loadPgRooms(pg); setTab('rooms-beds') }}>🚪 Rooms</button>
                                <button
                                  className="btn btn-sm"
                                  style={{ background:'linear-gradient(135deg,#EC4899,#F472B6)', color:'white', border:'none', boxShadow:'0 2px 8px rgba(236,72,153,0.35)' }}
                                  onClick={() => { setImagePg(pg); setPgImages(Array.isArray(pg.images) ? pg.images : []); setImageError(''); setImageSuccess(''); setTab('pg-images') }}
                                >📸 Images {Array.isArray(pg.images) && pg.images.length > 0 ? `(${pg.images.length})` : ''}</button>
                              </div>
                            </div>
                        ))}
                      </div>
                  )}
            </div>
        )}

        {/* ROOMS & BEDS */}
        {tab === 'rooms-beds' && (
            <div>
              <h2 style={{ fontSize: '1.3rem', color: 'var(--ink)', marginBottom: '1.5rem', fontFamily:'var(--font-display)' }}>🚪 Rooms & Beds Manager</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '1.5rem', alignItems: 'start' }}>
                {/* PG Selector */}
                <div style={{ background:'linear-gradient(160deg,#1A1040,#2D1B6E)', borderRadius:20, padding:'0.75rem', maxHeight:'70vh', overflowY:'auto', boxShadow:'0 8px 32px rgba(61,46,172,0.3)' }}>
                  <div style={{ fontSize:'0.68rem',fontWeight:800,textTransform:'uppercase',letterSpacing:'1.5px',color:'rgba(255,255,255,0.5)',padding:'0.5rem 0.75rem 0.75rem' }}>SELECT PG</div>
                  {pgs.map((pg, i) => {
                    const pgGrads = ['linear-gradient(135deg,#FF6B2B,#FF9B5E)','linear-gradient(135deg,#3D2EAC,#7C5CF6)','linear-gradient(135deg,#00B4A6,#26D4C4)','linear-gradient(135deg,#F43F5E,#FB7185)','linear-gradient(135deg,#F59E0B,#FBBF24)']
                    const isSelected = selectedPg?.id === pg.id
                    return (
                        <div key={pg.id} onClick={() => loadPgRooms(pg)}
                             style={{ padding:'0.875rem 0.75rem', borderRadius:12, cursor:'pointer', marginBottom:'0.3rem',
                               background: isSelected ? pgGrads[i % pgGrads.length] : 'rgba(255,255,255,0.06)',
                               border: isSelected ? 'none' : '1px solid rgba(255,255,255,0.08)',
                               transition:'all 0.2s',
                               boxShadow: isSelected ? '0 4px 16px rgba(0,0,0,0.3)' : 'none',
                             }}
                             onMouseEnter={e => { if(!isSelected) e.currentTarget.style.background='rgba(255,255,255,0.12)' }}
                             onMouseLeave={e => { if(!isSelected) e.currentTarget.style.background='rgba(255,255,255,0.06)' }}
                        >
                          <div style={{ fontWeight:700, fontSize:'0.875rem', color:'white' }}>{pg.name}</div>
                          <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.6)', marginTop:2 }}>📍 {pg.city}</div>
                        </div>
                    )
                  })}
                </div>

                {/* Rooms Panel */}
                <div>
                  {!selectedPg ? (
                      <div style={{ padding:'4rem 2rem', textAlign:'center', background:'linear-gradient(135deg,#F0EEFF,#EDE9FF)', borderRadius:20, color:'var(--indigo)', fontWeight:600, border:'2px dashed #C4BFF5' }}>
                        ← Select a PG to manage its rooms & beds
                      </div>
                  ) : (
                      <>
                        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
                          <div>
                            <h3 style={{ fontSize:'1.2rem', color:'var(--ink)', fontFamily:'var(--font-head)' }}>{selectedPg.name}</h3>
                            <p style={{ fontSize:'0.8rem', color:'var(--muted)' }}>📍 {selectedPg.city} — {pgRooms.length} room(s)</p>
                          </div>
                          <button className="btn btn-primary btn-sm" style={{ background:'linear-gradient(135deg,#FF6B2B,#FF9B5E)', boxShadow:'0 4px 14px rgba(255,107,43,0.4)' }} onClick={() => openModal('room')}>+ Add Room</button>
                        </div>
                        {roomsLoading ? <div className="loading-state"><div className="spinner" /></div> :
                            pgRooms.length === 0 ? (
                                <div style={{ padding:'2.5rem', textAlign:'center', background:'linear-gradient(135deg,#F0EEFF,#EDE9FF)', borderRadius:20, color:'var(--muted)', border:'2px dashed #C4BFF5' }}>
                                  No rooms yet. Click "+ Add Room" to create one.
                                </div>
                            ) : (
                                <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                                  {pgRooms.map((room, idx) => {
                                    const roomGrads = [
                                      { grad:'linear-gradient(135deg,#3D2EAC,#7C5CF6)', shadow:'rgba(61,46,172,0.3)' },
                                      { grad:'linear-gradient(135deg,#00B4A6,#26D4C4)', shadow:'rgba(0,180,166,0.3)' },
                                      { grad:'linear-gradient(135deg,#FF6B2B,#FF9B5E)', shadow:'rgba(255,107,43,0.3)' },
                                      { grad:'linear-gradient(135deg,#F43F5E,#FB7185)', shadow:'rgba(244,63,94,0.3)' },
                                      { grad:'linear-gradient(135deg,#F59E0B,#FBBF24)', shadow:'rgba(245,158,11,0.3)' },
                                    ]
                                    const rg = roomGrads[idx % roomGrads.length]
                                    return (
                                        <div key={room.id || idx} style={{ borderRadius:20, overflow:'hidden', boxShadow:`0 6px 24px ${rg.shadow}`, border:'none' }}>
                                          {/* Room Header — Gradient */}
                                          <div style={{ background: rg.grad, padding:'1rem 1.25rem', display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'0.5rem' }}>
                                            <div>
                                              <div style={{ fontWeight:800, color:'white', fontSize:'1rem', fontFamily:'var(--font-head)' }}>🚪 Room {room.roomNumber}</div>
                                              <div style={{ fontSize:'0.78rem', color:'rgba(255,255,255,0.75)', marginTop:2 }}>
                                                Cap: {room.capacity} &nbsp;·&nbsp; Avail: {room.availableBeds} &nbsp;·&nbsp; ₹{room.price?.toLocaleString()}/bed
                                              </div>
                                            </div>
                                            <div style={{ display:'flex', gap:'0.5rem' }}>
                                              <button style={{ background:'rgba(255,255,255,0.2)', border:'1px solid rgba(255,255,255,0.35)', color:'white', padding:'5px 12px', borderRadius:50, fontSize:'12px', fontWeight:700, cursor:'pointer', fontFamily:'var(--font-body)' }} onClick={() => openModal('bed', { room })}>+ Bed</button>
                                              <button style={{ background:'rgba(255,255,255,0.15)', border:'1px solid rgba(255,255,255,0.3)', color:'white', padding:'5px 10px', borderRadius:50, fontSize:'12px', cursor:'pointer' }} onClick={() => { setEditRoomForm({ id:room.id, roomNumber:room.roomNumber, capacity:room.capacity, price:room.price }); openModal('edit-room') }}>✏️</button>
                                              <button style={{ background:'rgba(220,38,38,0.3)', border:'1px solid rgba(255,100,100,0.4)', color:'white', padding:'5px 12px', borderRadius:50, fontSize:'12px', fontWeight:700, cursor:'pointer', fontFamily:'var(--font-body)' }} onClick={() => deleteRoom(room.id)}>Del</button>
                                            </div>
                                          </div>
                                          {/* Beds List — White bg */}
                                          <div style={{ background:'white', padding:'0.875rem 1.25rem' }}>
                                            <BedList key={(room.id || idx) + '-beds'} roomId={room.id} onDelete={deleteBed} />
                                          </div>
                                        </div>
                                    )
                                  })}
                                </div>
                            )}
                      </>
                  )}
                </div>
              </div>
            </div>
        )}

        {/* ✅ AMENITIES TAB */}
        {tab === 'amenities' && (
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
                <div>
                  <h2 style={{ fontSize:'1.2rem', color:'var(--deep)', fontWeight:700 }}>✨ PG Amenities</h2>
                  <p style={{ fontSize:'13px', color:'var(--muted)', marginTop:4 }}>Manage amenities for each of your PGs</p>
                </div>
              </div>

              {loading ? (
                  <div className="loading-state"><div className="spinner" /></div>
              ) : pgs.length === 0 ? (
                  <div className="empty-state">
                    <div className="emoji">✨</div>
                    <h3>Pehle ek PG create karo</h3>
                    <p style={{ color:'var(--muted)', fontSize:13 }}>You can add amenities after creating the PG</p>
                    <button className="btn btn-primary btn-sm" style={{ marginTop:'1rem' }} onClick={() => setTab('pgs')}>+ Add PG</button>
                  </div>
              ) : (
                  <div style={{ display:'flex', flexDirection:'column', gap:'1.25rem' }}>
                    {pgs.map(pg => {
                      const ams = Array.isArray(pg.amenities) ? pg.amenities : []
                      return (
                          <div key={pg.id} style={{ background:'white', borderRadius:'var(--radius)', border:'1px solid var(--border)', overflow:'hidden' }}>
                            {/* PG Header */}
                            <div style={{ padding:'1rem 1.5rem', borderBottom:'1px solid var(--border)', display:'flex', justifyContent:'space-between', alignItems:'center', background:'linear-gradient(135deg,#F5F3FF,#EDE9FE)' }}>
                              <div>
                                <div style={{ fontWeight:800, color:'var(--deep)', fontSize:'1rem' }}>🏠 {pg.name}</div>
                                <div style={{ fontSize:'12px', color:'var(--muted)', marginTop:2 }}>{pg.city} &nbsp;·&nbsp; ₹{pg.price?.toLocaleString()}/bed</div>
                              </div>
                              <button
                                  className="btn btn-primary btn-sm"
                                  style={{ background:'linear-gradient(135deg,#7C3AED,#A78BFA)', boxShadow:'0 4px 12px rgba(124,58,237,0.35)' }}
                                  onClick={() => openAmenityModal(pg)}
                              >
                                ✏️ Edit Amenities
                              </button>
                            </div>

                            {/* Amenities Display */}
                            <div style={{ padding:'1rem 1.5rem' }}>
                              {ams.length === 0 ? (
                                  <div style={{ display:'flex', alignItems:'center', gap:'0.75rem' }}>
                                    <span style={{ fontSize:'13px', color:'var(--muted)', fontStyle:'italic' }}>Koi amenity nahi add ki gayi abhi tak</span>
                                    <button className="btn btn-ghost btn-sm" style={{ fontSize:'12px' }} onClick={() => openAmenityModal(pg)}>+ Add Now</button>
                                  </div>
                              ) : (
                                  <div style={{ display:'flex', flexWrap:'wrap', gap:'0.5rem' }}>
                                    {ams.map(a => (
                                        <span key={a} style={{ background:'#EDE9FE', color:'#6D28D9', borderRadius:20, padding:'4px 12px', fontSize:'13px', fontWeight:600, display:'flex', alignItems:'center', gap:4 }}>
                                {a}
                              </span>
                                    ))}
                                  </div>
                              )}
                            </div>
                          </div>
                      )
                    })}
                  </div>
              )}
            </div>
        )}

        {/* COMPLAINTS TAB */}
        {tab === 'complaints' && (
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.5rem' }}>
                <h2 style={{ fontSize:'1.2rem', color:'var(--deep)', fontWeight:700 }}>
                  📣 Complaints ({complaints.length})
                </h2>
              </div>

              {complaintsLoading ? (
                  <div className="loading-state"><div className="spinner" /></div>
              ) : complaints.length === 0 ? (
                  <div className="empty-state">
                    <span className="emoji">📣</span>
                    <h3>No Complaints</h3>
                    <p>No complaints have been submitted yet.</p>
                  </div>
              ) : (
                  <div style={{ display:'flex', flexDirection:'column', gap:'1rem' }}>
                    {complaints.map(c => {
                      const statusColors = {
                        OPEN: { bg:'#FEF2F2', color:'#DC2626', label:'🔴 Open' },
                        IN_PROGRESS: { bg:'#FFFBEB', color:'#D97706', label:'🟡 In Progress' },
                        RESOLVED: { bg:'#ECFDF5', color:'#059669', label:'🟢 Resolved' },
                        CLOSED: { bg:'#F9FAFB', color:'#6B7280', label:'⚫ Closed' },
                      }
                      const st = statusColors[c.status] || statusColors.OPEN
                      return (
                          <div key={c.id} className="card" style={{ padding:'1.25rem', borderLeft:`4px solid ${st.color}` }}>
                            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'0.75rem', marginBottom:'0.75rem' }}>
                              <div>
                                <div style={{ fontWeight:700, color:'var(--deep)', fontSize:'1rem', marginBottom:'0.25rem' }}>{c.subject}</div>
                                <div style={{ fontSize:'0.8rem', color:'var(--muted)' }}>
                                  👤 {c.user?.name || 'User'} &nbsp;·&nbsp; 📧 {c.user?.email || ''} &nbsp;·&nbsp; 🏠 {c.pg?.name || 'PG'} &nbsp;·&nbsp; #{c.id}
                                </div>
                              </div>
                              <span style={{ background:st.bg, color:st.color, padding:'4px 12px', borderRadius:20, fontSize:'0.78rem', fontWeight:700 }}>{st.label}</span>
                            </div>

                            <p style={{ fontSize:'0.875rem', color:'var(--text)', background:'#F9FAFB', padding:'0.75rem', borderRadius:8, marginBottom:'0.75rem' }}>
                              {c.description}
                            </p>

                            {c.adminReply && (
                                <div style={{ background:'#F0FDF4', border:'1px solid #BBF7D0', borderRadius:8, padding:'0.75rem', marginBottom:'0.75rem' }}>
                                  <div style={{ fontSize:'0.72rem', fontWeight:800, color:'#166534', marginBottom:'4px' }}>✅ Your Reply</div>
                                  <p style={{ fontSize:'0.875rem', color:'#166534' }}>{c.adminReply}</p>
                                </div>
                            )}

                            {replyingTo === c.id ? (
                                <div style={{ marginTop:'0.75rem' }}>
                            <textarea
                                className="form-input"
                                rows={3}
                                placeholder="Reply likhein..."
                                value={replyForm.reply}
                                onChange={e => setReplyForm({ ...replyForm, reply: e.target.value })}
                                style={{ marginBottom:'0.5rem', resize:'vertical' }}
                            />
                                  <div style={{ display:'flex', gap:'0.5rem', alignItems:'center', flexWrap:'wrap' }}>
                                    <select className="form-select" style={{ width:'auto' }} value={replyForm.status} onChange={e => setReplyForm({ ...replyForm, status: e.target.value })}>
                                      <option value="IN_PROGRESS">🟡 In Progress</option>
                                      <option value="RESOLVED">🟢 Resolved</option>
                                      <option value="CLOSED">⚫ Closed</option>
                                    </select>
                                    <button className="btn btn-primary btn-sm" onClick={async () => {
                                      try {
                                        await api.put('/complaint/reply/' + c.id, { adminReply: replyForm.reply, status: replyForm.status })
                                        setReplyingTo(null)
                                        setReplyForm({ reply: '', status: 'IN_PROGRESS' })
                                        const endpoint = isSuperAdmin ? '/complaint/all' : '/complaint/admin'
                                        api.get(endpoint).then(data => setComplaints(Array.isArray(data) ? data : []))
                                      } catch(err) { alert(err.message) }
                                    }}>Send Reply</button>
                                    <button className="btn btn-ghost btn-sm" onClick={() => setReplyingTo(null)}>Cancel</button>
                                  </div>
                                </div>
                            ) : (
                                <div style={{ display:'flex', gap:'0.5rem', marginTop:'0.5rem' }}>
                                  <button className="btn btn-outline btn-sm" onClick={() => { setReplyingTo(c.id); setReplyForm({ reply: c.adminReply || '', status: c.status }) }}>
                                    ✏️ {c.adminReply ? 'Edit Reply' : 'Reply'}
                                  </button>
                                  <button className="btn btn-danger btn-sm" onClick={async () => {
                                    if(window.confirm('Delete this complaint?')) {
                                      await api.delete('/complaint/' + c.id)
                                      setComplaints(prev => prev.filter(x => x.id !== c.id))
                                    }
                                  }}>🗑️ Delete</button>
                                </div>
                            )}
                          </div>
                      )
                    })}
                  </div>
              )}
            </div>
        )}

        {/* ══════════════════════════════════════════════ */}
        {/* 📸 PG IMAGES TAB — Admin + SuperAdmin dono PG images manage kar sakte hain */}
        {/* ══════════════════════════════════════════════ */}
        {tab === 'pg-images' && (
            <PgImagesTab
                pgs={pgs}
                imagePg={imagePg}
                setImagePg={setImagePg}
                pgImages={pgImages}
                setPgImages={setPgImages}
                imageLoading={imageLoading}
                setImageLoading={setImageLoading}
                imageUploading={imageUploading}
                setImageUploading={setImageUploading}
                imageError={imageError}
                setImageError={setImageError}
                imageSuccess={imageSuccess}
                setImageSuccess={setImageSuccess}
                dragOver={dragOver}
                setDragOver={setDragOver}
                isSuperAdmin={isSuperAdmin}
            />
        )}

        {/* CATEGORIES */}
        {tab === 'categories' && isSuperAdmin && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.2rem', color: 'var(--deep)' }}>PG Categories ({categories.length})</h2>
                <button className="btn btn-primary btn-sm" onClick={() => openModal('cat')}>+ Add Category</button>
              </div>
              {categories.length === 0 ? (
                  <div className="empty-state"><div className="emoji">📂</div><h3>No Categories</h3><p>Create categories to organise PG listings.</p></div>
              ) : (
                  <div className="grid-3">
                    {categories.map(cat => (
                        <div key={cat.id} className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
                            <div style={{ width: '42px', height: '42px', background: 'rgba(232,87,26,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem' }}>🏷️</div>
                            <div>
                              <div style={{ fontWeight: 600, color: 'var(--deep)' }}>{cat.name}</div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>ID #{cat.id}</div>
                            </div>
                          </div>
                          <button className="btn btn-danger btn-sm" onClick={() => deleteCat(cat.id)} style={{ padding: '0.35rem 0.75rem' }}>×</button>
                        </div>
                    ))}
                  </div>
              )}
            </div>
        )}

        {/* CREATE ADMIN */}
        {tab === 'create-admin' && isSuperAdmin && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <div>
                  <h2 style={{ fontSize: '1.2rem', color: 'var(--deep)' }}>Admin Users ({admins.length})</h2>
                  <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '2px' }}>List of all admins and super admins</p>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => openModal('admin')}>+ Create Admin</button>
              </div>
              {admins.length === 0 ? (
                  <div style={{ background: 'rgba(255,215,0,0.05)', border: '1px solid rgba(255,215,0,0.2)', borderRadius: 'var(--radius)', padding: '2rem', textAlign: 'center' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '10px' }}>👤</div>
                    <p style={{ color: 'var(--muted)', fontSize: '14px', marginBottom: '1rem' }}>No admins found.</p>
                    <button className="btn btn-primary" onClick={() => openModal('admin')}>+ Create New Admin</button>
                  </div>
              ) : (
                  <div style={{ background: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead style={{ background: 'var(--warm)' }}>
                      <tr>
                        <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Name</th>
                        <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Email</th>
                        <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Phone</th>
                        <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Role</th>
                        <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Action</th>
                      </tr>
                      </thead>
                      <tbody>
                      {admins.map(admin => (
                          <tr key={admin.id} style={{ borderTop: '1px solid var(--border)' }}>
                            <td style={{ padding: '12px 16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: admin.role === 'ROLE_SUPER_ADMIN' ? 'linear-gradient(135deg,#E8571A,#FFD700)' : '#DBEAFE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '14px', color: admin.role === 'ROLE_SUPER_ADMIN' ? 'white' : '#1E40AF', flexShrink: 0 }}>
                                  {admin.name?.[0]?.toUpperCase()}
                                </div>
                                <span style={{ fontWeight: 600, color: 'var(--deep)' }}>{admin.name}</span>
                              </div>
                            </td>
                            <td style={{ padding: '12px 16px', color: 'var(--muted)', fontSize: '13px' }}>{admin.email}</td>
                            <td style={{ padding: '12px 16px', color: 'var(--muted)', fontSize: '13px' }}>{admin.phone || '—'}</td>
                            <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: admin.role === 'ROLE_SUPER_ADMIN' ? 'rgba(255,215,0,0.15)' : '#DBEAFE', color: admin.role === 'ROLE_SUPER_ADMIN' ? '#B8860B' : '#1E40AF', padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700 }}>
                          {admin.role === 'ROLE_SUPER_ADMIN' ? '👑 Super Admin' : '🛡️ Admin'}
                        </span>
                            </td>
                            <td style={{ padding: '12px 16px' }}>
                              <button className="btn btn-danger btn-sm" onClick={() => deleteAdmin(admin.id)}>Delete</button>
                            </td>
                          </tr>
                      ))}
                      </tbody>
                    </table>
                  </div>
              )}
            </div>
        )}

        {/* ✅ USERS TAB — SuperAdmin only — Full User Management */}
        {tab === 'users' && isSuperAdmin && (() => {
          const filteredUsers = users.filter(u => {
            const q = userSearch.toLowerCase()
            const matchSearch = !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q) || u.phone?.includes(q)
            const matchStatus = userStatusFilter === 'ALL' || u.status === userStatusFilter
            return matchSearch && matchStatus
          })
          const activeCount  = users.filter(u => u.status === 'ACTIVE').length
          const blockedCount = users.filter(u => u.status === 'INACTIVE').length

          return (
            <div>
              {/* Header */}
              <div style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', color: 'var(--deep)', fontWeight: 800 }}>👥 User Management</h2>
                <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '3px' }}>Saare registered users — details dekho, block ya unblock karo</p>
              </div>

              {/* Stats row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                {[
                  { label: 'Total Users', val: users.length,  bg: 'linear-gradient(135deg,#3D2EAC,#6255D4)', icon: '👥' },
                  { label: 'Active',      val: activeCount,   bg: 'linear-gradient(135deg,#10B981,#34D399)',  icon: '🟢' },
                  { label: 'Blocked',     val: blockedCount,  bg: 'linear-gradient(135deg,#F43F5E,#FB7185)',  icon: '🔴' },
                ].map(({ label, val, bg, icon }) => (
                  <div key={label} style={{ background: bg, borderRadius: 16, padding: '1rem 1.25rem', color: 'white' }}>
                    <div style={{ fontSize: '1.6rem', marginBottom: '2px' }}>{icon}</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 800, lineHeight: 1 }}>{val}</div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 600, opacity: 0.85, marginTop: '3px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
                  </div>
                ))}
              </div>

              {/* Search + Filter bar */}
              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <input
                  className="form-input"
                  placeholder="🔍  Name, email ya phone se search karo..."
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  style={{ flex: 1, minWidth: 200, fontSize: '0.875rem' }}
                />
                {['ALL','ACTIVE','INACTIVE'].map(s => (
                  <button key={s} onClick={() => setUserStatusFilter(s)}
                    style={{ padding: '0.45rem 1rem', borderRadius: 50, fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', border: '1.5px solid',
                      background: userStatusFilter === s ? (s === 'ACTIVE' ? '#ECFDF5' : s === 'INACTIVE' ? '#FEF2F2' : 'var(--indigo)') : 'white',
                      color:      userStatusFilter === s ? (s === 'ACTIVE' ? '#059669' : s === 'INACTIVE' ? '#DC2626' : 'white') : 'var(--muted)',
                      borderColor: userStatusFilter === s ? (s === 'ACTIVE' ? '#A7F3D0' : s === 'INACTIVE' ? '#FECACA' : 'var(--indigo)') : 'var(--border)',
                    }}>
                    {s === 'ALL' ? '🌐 All' : s === 'ACTIVE' ? '🟢 Active' : '🔴 Blocked'}
                  </button>
                ))}
              </div>

              {/* Table */}
              {usersLoading ? (
                <div className="loading-state"><div className="spinner" /> Loading users...</div>
              ) : filteredUsers.length === 0 ? (
                <div className="empty-state"><div className="emoji">👥</div><h3>{userSearch || userStatusFilter !== 'ALL' ? 'Koi result nahi mila' : 'No users found'}</h3></div>
              ) : (
                <div style={{ background: 'white', borderRadius: 'var(--radius)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead style={{ background: 'var(--surface)' }}>
                      <tr>
                        {['#', 'User', 'Contact', 'Gender', 'Joined', 'Status', 'Actions'].map(h => (
                          <th key={h} style={{ padding: '11px 14px', textAlign: 'left', fontSize: '10.5px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u, idx) => {
                        const isBlocked = u.status === 'INACTIVE'
                        const joined = u.createdDate ? new Date(u.createdDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'
                        const avatarBg = isBlocked ? 'linear-gradient(135deg,#F43F5E,#FB7185)' : 'linear-gradient(135deg,#3D2EAC,#6255D4)'
                        return (
                          <tr key={u.id} style={{ borderTop: '1px solid var(--border)', transition: 'background 0.15s' }}
                            onMouseEnter={e => e.currentTarget.style.background = '#FAFAFE'}
                            onMouseLeave={e => e.currentTarget.style.background = ''}>
                            <td style={{ padding: '12px 14px', color: 'var(--muted)', fontSize: '0.8rem', fontWeight: 600 }}>#{idx + 1}</td>
                            <td style={{ padding: '12px 14px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{ width: 36, height: 36, borderRadius: '50%', background: avatarBg, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14, flexShrink: 0, opacity: isBlocked ? 0.6 : 1 }}>
                                  {u.name?.[0]?.toUpperCase() || '?'}
                                </div>
                                <div>
                                  <div style={{ fontWeight: 700, color: isBlocked ? 'var(--muted)' : 'var(--deep)', fontSize: '0.875rem', textDecoration: isBlocked ? 'line-through' : 'none' }}>{u.name}</div>
                                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 1 }}>{u.email}</div>
                                </div>
                              </div>
                            </td>
                            <td style={{ padding: '12px 14px' }}>
                              <div style={{ fontSize: '0.82rem', color: 'var(--text)' }}>{u.phone || '—'}</div>
                            </td>
                            <td style={{ padding: '12px 14px', color: 'var(--muted)', fontSize: '0.82rem' }}>
                              {u.gender ? (u.gender === 'Male' ? '♂ Male' : u.gender === 'Female' ? '♀ Female' : u.gender) : '—'}
                            </td>
                            <td style={{ padding: '12px 14px', color: 'var(--muted)', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>{joined}</td>
                            <td style={{ padding: '12px 14px' }}>
                              <span style={{ padding: '3px 10px', borderRadius: 50, fontSize: '0.72rem', fontWeight: 700,
                                background: isBlocked ? '#FEF2F2' : '#ECFDF5',
                                color:      isBlocked ? '#DC2626'  : '#059669',
                                border:     `1px solid ${isBlocked ? '#FECACA' : '#A7F3D0'}` }}>
                                {isBlocked ? '🔴 Blocked' : '🟢 Active'}
                              </span>
                            </td>
                            <td style={{ padding: '12px 14px' }}>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                {/* View Details */}
                                <button
                                  onClick={async () => {
                                    try {
                                      const detail = await api.get(`/api/superadmin/users/${u.id}`)
                                      setSelectedUser(detail)
                                    } catch { setSelectedUser(u) }
                                  }}
                                  style={{ padding: '5px 12px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer',
                                    background: '#EEF2FF', color: '#3D2EAC', border: '1.5px solid #C7D2FE', whiteSpace: 'nowrap' }}>
                                  👁 Details
                                </button>
                                {/* Block / Unblock */}
                                {isBlocked ? (
                                  <button
                                    onClick={() => askConfirm(`${u.name} ko unblock karein? Wo dobara login kar sakenge.`, async () => {
                                      await api.put(`/api/superadmin/users/${u.id}/unblock`)
                                      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, status: 'ACTIVE' } : x))
                                      if (selectedUser?.id === u.id) setSelectedUser(prev => ({ ...prev, status: 'ACTIVE' }))
                                    })}
                                    style={{ padding: '5px 12px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer',
                                      background: '#ECFDF5', color: '#059669', border: '1.5px solid #A7F3D0', whiteSpace: 'nowrap' }}>
                                    ✅ Unblock
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => askConfirm(`${u.name} ko block karein? Wo login nahi kar payenge.`, async () => {
                                      await api.put(`/api/superadmin/users/${u.id}/block`)
                                      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, status: 'INACTIVE' } : x))
                                      if (selectedUser?.id === u.id) setSelectedUser(prev => ({ ...prev, status: 'INACTIVE' }))
                                    })}
                                    style={{ padding: '5px 12px', borderRadius: 50, fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer',
                                      background: '#FEF2F2', color: '#DC2626', border: '1.5px solid #FECACA', whiteSpace: 'nowrap' }}>
                                    🚫 Block
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                  <div style={{ padding: '10px 16px', background: 'var(--surface)', borderTop: '1px solid var(--border)', fontSize: '0.78rem', color: 'var(--muted)', fontWeight: 600 }}>
                    {filteredUsers.length} / {users.length} users shown
                  </div>
                </div>
              )}

              {/* ── User Detail Modal ── */}
              {selectedUser && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(13,11,30,0.55)', backdropFilter: 'blur(4px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
                  onClick={e => { if (e.target === e.currentTarget) setSelectedUser(null) }}>
                  <div style={{ background: 'white', borderRadius: 20, width: '100%', maxWidth: 480, boxShadow: 'var(--shadow-xl)', overflow: 'hidden' }}>
                    {/* Modal header with gradient avatar */}
                    <div style={{ background: selectedUser.status === 'INACTIVE' ? 'linear-gradient(135deg,#F43F5E,#FB7185)' : 'linear-gradient(135deg,#3D2EAC,#6255D4)', padding: '1.75rem', position: 'relative' }}>
                      <button onClick={() => setSelectedUser(null)}
                        style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', width: 30, height: 30, borderRadius: '50%', cursor: 'pointer', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        ×
                      </button>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.25)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 24, border: '2.5px solid rgba(255,255,255,0.4)', flexShrink: 0 }}>
                          {selectedUser.name?.[0]?.toUpperCase() || '?'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 800, fontSize: '1.15rem', color: 'white' }}>{selectedUser.name}</div>
                          <div style={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.75)', marginTop: 3 }}>{selectedUser.email}</div>
                          <span style={{ display: 'inline-block', marginTop: 6, padding: '2px 10px', borderRadius: 50, fontSize: '0.7rem', fontWeight: 700,
                            background: selectedUser.status === 'INACTIVE' ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.2)',
                            color: 'white', border: '1px solid rgba(255,255,255,0.35)' }}>
                            {selectedUser.status === 'INACTIVE' ? '🔴 Blocked' : '🟢 Active'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Details grid */}
                    <div style={{ padding: '1.5rem' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem', marginBottom: '1.25rem' }}>
                        {[
                          { label: '📱 Phone',    val: selectedUser.phone  || '—' },
                          { label: '⚥ Gender',   val: selectedUser.gender || '—' },
                          { label: '🎭 Role',     val: selectedUser.role === 'ROLE_USER' ? 'User' : selectedUser.role || '—' },
                          { label: '🆔 User ID',  val: `#${selectedUser.id}` },
                          { label: '📅 Joined',   val: selectedUser.createdDate ? new Date(selectedUser.createdDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }) : '—' },
                          { label: '📊 Status',   val: selectedUser.status === 'ACTIVE' ? 'Active' : 'Blocked' },
                        ].map(({ label, val }) => (
                          <div key={label} style={{ background: 'var(--surface)', borderRadius: 10, padding: '0.75rem 1rem', border: '1px solid var(--border)' }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4 }}>{label}</div>
                            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--deep)' }}>{val}</div>
                          </div>
                        ))}
                      </div>

                      {/* Action buttons */}
                      <div style={{ display: 'flex', gap: '0.75rem' }}>
                        {selectedUser.status === 'INACTIVE' ? (
                          <button style={{ flex: 1, padding: '0.65rem', borderRadius: 12, background: 'linear-gradient(135deg,#10B981,#34D399)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.875rem' }}
                            onClick={() => askConfirm(`${selectedUser.name} ko unblock karein?`, async () => {
                              await api.put(`/api/superadmin/users/${selectedUser.id}/unblock`)
                              setUsers(prev => prev.map(x => x.id === selectedUser.id ? { ...x, status: 'ACTIVE' } : x))
                              setSelectedUser(prev => ({ ...prev, status: 'ACTIVE' }))
                            })}>
                            ✅ User ko Unblock Karo
                          </button>
                        ) : (
                          <button style={{ flex: 1, padding: '0.65rem', borderRadius: 12, background: 'linear-gradient(135deg,#F43F5E,#FB7185)', color: 'white', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.875rem' }}
                            onClick={() => askConfirm(`${selectedUser.name} ko block karein? Login band ho jayega.`, async () => {
                              await api.put(`/api/superadmin/users/${selectedUser.id}/block`)
                              setUsers(prev => prev.map(x => x.id === selectedUser.id ? { ...x, status: 'INACTIVE' } : x))
                              setSelectedUser(prev => ({ ...prev, status: 'INACTIVE' }))
                            })}>
                            🚫 User ko Block Karo
                          </button>
                        )}
                        <button style={{ padding: '0.65rem 1.25rem', borderRadius: 12, background: 'var(--surface)', color: 'var(--muted)', border: '1.5px solid var(--border)', fontWeight: 700, cursor: 'pointer', fontSize: '0.875rem' }}
                          onClick={() => setSelectedUser(null)}>
                          Close
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })()}


        {/* ══════════════════════════════════════════════════════════════
            VACANCY CALENDAR TAB
        ══════════════════════════════════════════════════════════════ */}
        {tab === 'vacancy-calendar' && (() => {
          const today = new Date()
          const { year, month } = calendarViewMonth
          const firstDay = new Date(year, month, 1)
          const lastDay  = new Date(year, month + 1, 0)
          const startPad = firstDay.getDay() // 0=Sun

          // Sab days of month
          const days = []
          for (let d = 1; d <= lastDay.getDate(); d++) days.push(d)

          // Date ke liye bookings dhundo
          const bookingsForDay = (day) => {
            const date = new Date(year, month, day)
            return calendarBookings.filter(b => {
              if (!b.checkInDate || !b.checkOutDate) return false
              const ci = new Date(b.checkInDate)
              const co = new Date(b.checkOutDate)
              return date >= ci && date <= co
            })
          }

          const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
          const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

          // Upcoming move-ins and move-outs (next 30 days)
          const upcoming = calendarBookings
            .filter(b => {
              if (!b.checkInDate) return false
              const ci = new Date(b.checkInDate)
              const diff = (ci - today) / (1000 * 60 * 60 * 24)
              return diff >= 0 && diff <= 30
            })
            .sort((a,b) => new Date(a.checkInDate) - new Date(b.checkInDate))

          const recentOut = calendarBookings
            .filter(b => {
              if (!b.checkOutDate) return false
              const co = new Date(b.checkOutDate)
              const diff = (co - today) / (1000 * 60 * 60 * 24)
              return diff >= -7 && diff <= 30
            })
            .sort((a,b) => new Date(a.checkOutDate) - new Date(b.checkOutDate))

          const totalBeds  = new Set(calendarBookings.map(b => b.bedId)).size
          const activeNow  = calendarBookings.filter(b => {
            if (!b.checkInDate || !b.checkOutDate) return false
            const ci = new Date(b.checkInDate), co = new Date(b.checkOutDate)
            return today >= ci && today <= co
          }).length

          return (
            <div>
              <div style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', color: 'var(--deep)', fontWeight: 800 }}>📅 Vacancy Calendar</h2>
                <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: 3 }}>Bed availability, move-in/move-out schedule aur future bookings</p>
              </div>

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                {[
                  { label: 'Total Booked Beds', val: totalBeds, bg: 'linear-gradient(135deg,#3D2EAC,#6255D4)', icon: '🛏️' },
                  { label: 'Currently Occupied', val: activeNow, bg: 'linear-gradient(135deg,#F43F5E,#FB7185)', icon: '👤' },
                  { label: 'Move-ins (30 days)', val: upcoming.length, bg: 'linear-gradient(135deg,#10B981,#34D399)', icon: '📥' },
                ].map(({ label, val, bg, icon }) => (
                  <div key={label} style={{ background: bg, borderRadius: 16, padding: '1rem 1.25rem', color: 'white' }}>
                    <div style={{ fontSize: '1.5rem', marginBottom: 2 }}>{icon}</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: 800, lineHeight: 1 }}>{val}</div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, opacity: 0.85, marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
                  </div>
                ))}
              </div>

              {calendarLoading ? (
                <div className="loading-state"><div className="spinner" /> Loading calendar...</div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.25rem', alignItems: 'start' }}>

                  {/* ── Calendar Grid ── */}
                  <div style={{ background: 'white', borderRadius: 20, border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
                    {/* Month nav */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.25rem', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
                      <button onClick={() => setCalendarViewMonth(p => {
                          let m = p.month - 1, y = p.year
                          if (m < 0) { m = 11; y-- }
                          return { year: y, month: m }
                        })}
                        style={{ background: 'var(--border)', border: 'none', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontWeight: 700, color: 'var(--deep)' }}>‹ Prev</button>
                      <span style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--deep)' }}>{MONTHS[month]} {year}</span>
                      <button onClick={() => setCalendarViewMonth(p => {
                          let m = p.month + 1, y = p.year
                          if (m > 11) { m = 0; y++ }
                          return { year: y, month: m }
                        })}
                        style={{ background: 'var(--border)', border: 'none', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontWeight: 700, color: 'var(--deep)' }}>Next ›</button>
                    </div>

                    {/* Day headers */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid var(--border)' }}>
                      {DAYS.map(d => (
                        <div key={d} style={{ padding: '8px 4px', textAlign: 'center', fontSize: '0.7rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>{d}</div>
                      ))}
                    </div>

                    {/* Calendar cells */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
                      {/* padding for first week */}
                      {Array(startPad).fill(null).map((_, i) => (
                        <div key={'pad-' + i} style={{ padding: '8px', minHeight: 70, borderRight: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: '#FAFAFE' }} />
                      ))}
                      {days.map(day => {
                        const dayBookings = bookingsForDay(day)
                        const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year
                        const hasBookings = dayBookings.length > 0
                        return (
                          <div key={day} style={{
                            padding: '6px 8px', minHeight: 70,
                            borderRight: '1px solid var(--border)', borderBottom: '1px solid var(--border)',
                            background: isToday ? '#EEF2FF' : 'white',
                            position: 'relative'
                          }}>
                            <div style={{
                              fontWeight: isToday ? 900 : 500,
                              fontSize: '0.82rem',
                              marginBottom: 4,
                              width: isToday ? 22 : 'auto',
                              height: isToday ? 22 : 'auto',
                              background: isToday ? 'var(--indigo)' : 'transparent',
                              color: isToday ? 'white' : 'var(--deep)',
                              borderRadius: isToday ? '50%' : 0,
                              display: 'flex', alignItems: 'center', justifyContent: 'center'
                            }}>{day}</div>
                            {hasBookings && (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                {dayBookings.slice(0, 3).map(b => (
                                  <div key={b.id} style={{
                                    background: 'linear-gradient(135deg,#3D2EAC,#6255D4)',
                                    color: 'white', borderRadius: 4,
                                    padding: '1px 5px', fontSize: '0.62rem', fontWeight: 700,
                                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                                  }} title={`Bed ${b.bedNumber} • Room ${b.roomNumber}`}>
                                    🛏 {b.bedNumber}
                                  </div>
                                ))}
                                {dayBookings.length > 3 && (
                                  <div style={{ fontSize: '0.6rem', color: 'var(--muted)', fontWeight: 700 }}>+{dayBookings.length - 3} more</div>
                                )}
                              </div>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* ── Side Panel: Upcoming Move-ins / Move-outs ── */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {/* Move-ins */}
                    <div style={{ background: 'white', borderRadius: 16, border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
                      <div style={{ padding: '0.875rem 1rem', borderBottom: '1px solid var(--border)', background: 'linear-gradient(135deg,#ECFDF5,#D1FAE5)' }}>
                        <div style={{ fontWeight: 800, color: '#065F46', fontSize: '0.875rem' }}>📥 Upcoming Move-ins</div>
                        <div style={{ fontSize: '0.72rem', color: '#059669', marginTop: 2 }}>Next 30 days</div>
                      </div>
                      <div style={{ maxHeight: 220, overflowY: 'auto' }}>
                        {upcoming.length === 0 ? (
                          <div style={{ padding: '1rem', color: 'var(--muted)', fontSize: '0.82rem', textAlign: 'center' }}>Koi upcoming move-in nahi</div>
                        ) : upcoming.map(b => (
                          <div key={b.id} style={{ padding: '0.65rem 1rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--deep)' }}>Bed {b.bedNumber} • Room {b.roomNumber}</div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: 1 }}>{b.pgName}</div>
                            </div>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#059669', background: '#ECFDF5', padding: '2px 8px', borderRadius: 50 }}>
                              {new Date(b.checkInDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Move-outs */}
                    <div style={{ background: 'white', borderRadius: 16, border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
                      <div style={{ padding: '0.875rem 1rem', borderBottom: '1px solid var(--border)', background: 'linear-gradient(135deg,#FEF3C7,#FDE68A)' }}>
                        <div style={{ fontWeight: 800, color: '#92400E', fontSize: '0.875rem' }}>📤 Upcoming Move-outs</div>
                        <div style={{ fontSize: '0.72rem', color: '#B45309', marginTop: 2 }}>Next 30 days</div>
                      </div>
                      <div style={{ maxHeight: 220, overflowY: 'auto' }}>
                        {recentOut.length === 0 ? (
                          <div style={{ padding: '1rem', color: 'var(--muted)', fontSize: '0.82rem', textAlign: 'center' }}>Koi upcoming move-out nahi</div>
                        ) : recentOut.map(b => (
                          <div key={b.id} style={{ padding: '0.65rem 1rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--deep)' }}>Bed {b.bedNumber} • Room {b.roomNumber}</div>
                              <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: 1 }}>{b.pgName}</div>
                            </div>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#B45309', background: '#FEF3C7', padding: '2px 8px', borderRadius: 50 }}>
                              {new Date(b.checkOutDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* All bookings list */}
                    <div style={{ background: 'white', borderRadius: 16, border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
                      <div style={{ padding: '0.875rem 1rem', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
                        <div style={{ fontWeight: 800, color: 'var(--deep)', fontSize: '0.875rem' }}>📋 All Active Bookings ({calendarBookings.length})</div>
                      </div>
                      <div style={{ maxHeight: 240, overflowY: 'auto' }}>
                        {calendarBookings.length === 0 ? (
                          <div style={{ padding: '1rem', color: 'var(--muted)', fontSize: '0.82rem', textAlign: 'center' }}>Koi confirmed booking nahi</div>
                        ) : calendarBookings.map(b => (
                          <div key={b.id} style={{ padding: '0.65rem 1rem', borderBottom: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'var(--deep)' }}>🛏 Bed {b.bedNumber} • Room {b.roomNumber}</div>
                              <span style={{ fontSize: '0.68rem', fontWeight: 700, background: '#EEF2FF', color: 'var(--indigo)', padding: '2px 8px', borderRadius: 50 }}>#{b.id}</span>
                            </div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: 2 }}>{b.pgName} • {b.pgCity}</div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: 1 }}>
                              {b.checkInDate ? new Date(b.checkInDate).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : '—'} →
                              {b.checkOutDate ? new Date(b.checkOutDate).toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' }) : ' Open-ended'}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              )}
            </div>
          )
        })()}

        {/* ══════════════════════════════════════════════════════════════
            MAINTENANCE REQUEST TAB
        ══════════════════════════════════════════════════════════════ */}
        {tab === 'maintenance' && (() => {
          const STATUS_META = {
            OPEN:        { label: '🔴 Open',        bg: '#FEF2F2', color: '#DC2626', border: '#FECACA' },
            IN_PROGRESS: { label: '🟡 In Progress',  bg: '#FFF7ED', color: '#EA580C', border: '#FED7AA' },
            FIXED:       { label: '🟢 Fixed',        bg: '#ECFDF5', color: '#059669', border: '#A7F3D0' },
            CLOSED:      { label: '⚫ Closed',       bg: '#F3F4F6', color: '#6B7280', border: '#D1D5DB' },
          }
          const PRIORITY_META = {
            LOW:    { label: '🔵 Low',    color: '#3B82F6' },
            MEDIUM: { label: '🟡 Medium', color: '#F59E0B' },
            HIGH:   { label: '🔴 High',   color: '#EF4444' },
            URGENT: { label: '🚨 Urgent', color: '#7C3AED' },
          }

          const filtered = maintenanceFilter === 'ALL'
            ? maintenanceList
            : maintenanceList.filter(m => m.status === maintenanceFilter)

          const countByStatus = (s) => maintenanceList.filter(m => m.status === s).length

          const handleUpdate = async () => {
            if (!selectedMaintenance) return
            setMaintenanceUpdating(true)
            try {
              const payload = {}
              if (maintenanceUpdateForm.status)     payload.status     = maintenanceUpdateForm.status
              if (maintenanceUpdateForm.assignedTo) payload.assignedTo = maintenanceUpdateForm.assignedTo
              if (maintenanceUpdateForm.adminNote)  payload.adminNote  = maintenanceUpdateForm.adminNote
              if (maintenanceUpdateForm.priority)   payload.priority   = maintenanceUpdateForm.priority
              const updated = await api.put('/maintenance/update/' + selectedMaintenance.id, payload)
              setMaintenanceList(prev => prev.map(m => m.id === selectedMaintenance.id ? updated : m))
              setSelectedMaintenance(updated)
            } catch(e) {
              alert('Update failed: ' + (e?.message || 'Unknown error'))
            } finally { setMaintenanceUpdating(false) }
          }

          return (
            <div>
              <div style={{ marginBottom: '1.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', color: 'var(--deep)', fontWeight: 800 }}>🔧 Maintenance Requests</h2>
                <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: 3 }}>Tenant requests track karo — assign karo, status update karo</p>
              </div>

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.875rem', marginBottom: '1.5rem' }}>
                {[
                  { label: 'Open',        val: countByStatus('OPEN'),        bg: 'linear-gradient(135deg,#F43F5E,#FB7185)' },
                  { label: 'In Progress', val: countByStatus('IN_PROGRESS'), bg: 'linear-gradient(135deg,#F59E0B,#FBBF24)' },
                  { label: 'Fixed',       val: countByStatus('FIXED'),       bg: 'linear-gradient(135deg,#10B981,#34D399)' },
                  { label: 'Closed',      val: countByStatus('CLOSED'),      bg: 'linear-gradient(135deg,#6B7280,#9CA3AF)' },
                ].map(({ label, val, bg }) => (
                  <div key={label} style={{ background: bg, borderRadius: 14, padding: '0.875rem 1rem', color: 'white' }}>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1 }}>{val}</div>
                    <div style={{ fontSize: '0.72rem', fontWeight: 600, opacity: 0.9, marginTop: 3, textTransform: 'uppercase' }}>{label}</div>
                  </div>
                ))}
              </div>

              {/* Filter pills */}
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
                {['ALL', 'OPEN', 'IN_PROGRESS', 'FIXED', 'CLOSED'].map(s => (
                  <button key={s} onClick={() => setMaintenanceFilter(s)}
                    style={{ padding: '0.4rem 1rem', borderRadius: 50, fontSize: '0.78rem', fontWeight: 700,
                      cursor: 'pointer', border: '1.5px solid',
                      background: maintenanceFilter === s ? 'var(--indigo)' : 'white',
                      color: maintenanceFilter === s ? 'white' : 'var(--muted)',
                      borderColor: maintenanceFilter === s ? 'var(--indigo)' : 'var(--border)' }}>
                    {s === 'ALL' ? '🌐 All' : s === 'IN_PROGRESS' ? '🟡 In Progress' : STATUS_META[s]?.label || s}
                    {s !== 'ALL' && <span style={{ marginLeft: 5, opacity: 0.8 }}>({countByStatus(s)})</span>}
                  </button>
                ))}
                <button onClick={() => { setMaintenanceLoading(true); const ep = isSuperAdmin ? '/maintenance/all' : '/maintenance/admin'; api.get(ep).then(d => setMaintenanceList(Array.isArray(d)?d:[])).catch(()=>{}).finally(()=>setMaintenanceLoading(false)) }}
                  style={{ padding: '0.4rem 1rem', borderRadius: 50, fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', border: '1.5px solid var(--border)', background: 'white', color: 'var(--muted)', marginLeft: 'auto' }}>
                  🔄 Refresh
                </button>
              </div>

              {maintenanceLoading ? (
                <div className="loading-state"><div className="spinner" /> Loading requests...</div>
              ) : filtered.length === 0 ? (
                <div className="empty-state"><div className="emoji">🔧</div><h3>Koi maintenance request nahi</h3></div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: selectedMaintenance ? '1fr 380px' : '1fr', gap: '1.25rem', alignItems: 'start' }}>

                  {/* Request list */}
                  <div style={{ background: 'white', borderRadius: 16, border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead style={{ background: 'var(--surface)' }}>
                        <tr>
                          {['#', 'Title & Location', 'Tenant / PG', 'Priority', 'Assigned To', 'Status', 'Date', 'Action'].map(h => (
                            <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontSize: '10px', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((m, idx) => {
                          const sm = STATUS_META[m.status]   || { label: m.status, bg: '#F3F4F6', color: '#6B7280', border: '#D1D5DB' }
                          const pm = PRIORITY_META[m.priority] || { label: m.priority, color: '#6B7280' }
                          const isSelected = selectedMaintenance?.id === m.id
                          return (
                            <tr key={m.id}
                              style={{ borderTop: '1px solid var(--border)', background: isSelected ? '#F0F4FF' : '', cursor: 'pointer', transition: 'background 0.15s' }}
                              onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = '#FAFAFE' }}
                              onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = '' }}>
                              <td style={{ padding: '11px 12px', color: 'var(--muted)', fontSize: '0.78rem', fontWeight: 600 }}>#{idx+1}</td>
                              <td style={{ padding: '11px 12px', maxWidth: 200 }}>
                                <div style={{ fontWeight: 700, fontSize: '0.83rem', color: 'var(--deep)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.title}</div>
                                {m.location && <div style={{ fontSize: '0.7rem', color: 'var(--muted)', marginTop: 1 }}>📍 {m.location}</div>}
                              </td>
                              <td style={{ padding: '11px 12px' }}>
                                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--deep)' }}>{m.user?.name || '—'}</div>
                                <div style={{ fontSize: '0.68rem', color: 'var(--muted)', marginTop: 1 }}>{m.pg?.name || '—'}</div>
                              </td>
                              <td style={{ padding: '11px 12px' }}>
                                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: pm.color }}>{pm.label}</span>
                              </td>
                              <td style={{ padding: '11px 12px', fontSize: '0.75rem', color: m.assignedTo ? 'var(--deep)' : 'var(--muted)', fontWeight: m.assignedTo ? 600 : 400 }}>
                                {m.assignedTo || '— Unassigned'}
                              </td>
                              <td style={{ padding: '11px 12px' }}>
                                <span style={{ padding: '3px 9px', borderRadius: 50, fontSize: '0.68rem', fontWeight: 700,
                                  background: sm.bg, color: sm.color, border: `1px solid ${sm.border}` }}>
                                  {sm.label}
                                </span>
                              </td>
                              <td style={{ padding: '11px 12px', fontSize: '0.7rem', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                                {m.createdAt ? new Date(m.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) : '—'}
                              </td>
                              <td style={{ padding: '11px 12px' }}>
                                <div style={{ display: 'flex', gap: 5 }}>
                                  <button onClick={() => {
                                    setSelectedMaintenance(m)
                                    setMaintenanceUpdateForm({ status: m.status || '', assignedTo: m.assignedTo || '', adminNote: m.adminNote || '', priority: m.priority || '' })
                                  }}
                                    style={{ padding: '4px 10px', borderRadius: 50, fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer',
                                      background: isSelected ? 'var(--indigo)' : '#EEF2FF', color: isSelected ? 'white' : 'var(--indigo)',
                                      border: '1.5px solid', borderColor: isSelected ? 'var(--indigo)' : '#C7D2FE' }}>
                                    {isSelected ? '✏️ Editing' : '✏️ Manage'}
                                  </button>
                                  <button onClick={() => askConfirm('Delete this maintenance request?', async () => {
                                    await api.delete('/maintenance/' + m.id)
                                    setMaintenanceList(prev => prev.filter(x => x.id !== m.id))
                                    if (selectedMaintenance?.id === m.id) setSelectedMaintenance(null)
                                  })}
                                    style={{ padding: '4px 8px', borderRadius: 50, fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer',
                                      background: '#FEF2F2', color: '#DC2626', border: '1.5px solid #FECACA' }}>🗑</button>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                    <div style={{ padding: '9px 14px', background: 'var(--surface)', borderTop: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 600 }}>
                      {filtered.length} / {maintenanceList.length} requests
                    </div>
                  </div>

                  {/* Manage Panel */}
                  {selectedMaintenance && (
                    <div style={{ background: 'white', borderRadius: 16, border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow)', position: 'sticky', top: 80 }}>
                      {/* Header */}
                      <div style={{ background: 'linear-gradient(135deg,#3D2EAC,#6255D4)', padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontWeight: 800, color: 'white', fontSize: '0.95rem', marginBottom: 4 }}>{selectedMaintenance.title}</div>
                          {selectedMaintenance.location && <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.75)' }}>📍 {selectedMaintenance.location}</div>}
                        </div>
                        <button onClick={() => setSelectedMaintenance(null)}
                          style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', borderRadius: '50%', width: 26, height: 26, cursor: 'pointer', fontWeight: 700, fontSize: 14 }}>×</button>
                      </div>

                      <div style={{ padding: '1rem' }}>
                        {/* Complaint detail */}
                        <div style={{ background: 'var(--surface)', borderRadius: 10, padding: '0.75rem', marginBottom: '1rem', fontSize: '0.8rem', color: 'var(--text)', lineHeight: 1.5 }}>
                          {selectedMaintenance.description || 'No description provided.'}
                        </div>

                        <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: '0.875rem' }}>
                          <span style={{ fontWeight: 700, color: 'var(--deep)' }}>👤 {selectedMaintenance.user?.name}</span>
                          {' · '}{selectedMaintenance.pg?.name}
                          {' · '}Raised {selectedMaintenance.createdAt ? new Date(selectedMaintenance.createdAt).toLocaleDateString('en-IN') : '—'}
                        </div>

                        {/* Update form */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                          {/* Status */}
                          <div>
                            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--deep)', display: 'block', marginBottom: 4, textTransform: 'uppercase' }}>Status</label>
                            <select className="form-select" value={maintenanceUpdateForm.status}
                              onChange={e => setMaintenanceUpdateForm(p => ({ ...p, status: e.target.value }))}
                              style={{ fontSize: '0.83rem' }}>
                              <option value="">-- Select Status --</option>
                              <option value="OPEN">🔴 Open</option>
                              <option value="IN_PROGRESS">🟡 In Progress</option>
                              <option value="FIXED">🟢 Fixed</option>
                              <option value="CLOSED">⚫ Closed</option>
                            </select>
                          </div>

                          {/* Priority */}
                          <div>
                            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--deep)', display: 'block', marginBottom: 4, textTransform: 'uppercase' }}>Priority</label>
                            <select className="form-select" value={maintenanceUpdateForm.priority}
                              onChange={e => setMaintenanceUpdateForm(p => ({ ...p, priority: e.target.value }))}
                              style={{ fontSize: '0.83rem' }}>
                              <option value="">-- Select Priority --</option>
                              <option value="LOW">🔵 Low</option>
                              <option value="MEDIUM">🟡 Medium</option>
                              <option value="HIGH">🔴 High</option>
                              <option value="URGENT">🚨 Urgent</option>
                            </select>
                          </div>

                          {/* Assign to */}
                          <div>
                            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--deep)', display: 'block', marginBottom: 4, textTransform: 'uppercase' }}>Assign To</label>
                            <input className="form-input" placeholder="e.g. Ramesh (Plumber), Maintenance Team"
                              value={maintenanceUpdateForm.assignedTo}
                              onChange={e => setMaintenanceUpdateForm(p => ({ ...p, assignedTo: e.target.value }))}
                              style={{ fontSize: '0.83rem' }} />
                          </div>

                          {/* Admin note */}
                          <div>
                            <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--deep)', display: 'block', marginBottom: 4, textTransform: 'uppercase' }}>Admin Note</label>
                            <textarea className="form-input" rows={3} placeholder="Tenant ko kya message dena chahte ho..."
                              value={maintenanceUpdateForm.adminNote}
                              onChange={e => setMaintenanceUpdateForm(p => ({ ...p, adminNote: e.target.value }))}
                              style={{ fontSize: '0.83rem', resize: 'vertical' }} />
                          </div>

                          <button onClick={handleUpdate} disabled={maintenanceUpdating}
                            style={{ padding: '0.65rem', borderRadius: 10,
                              background: maintenanceUpdating ? 'var(--muted)' : 'linear-gradient(135deg,#3D2EAC,#6255D4)',
                              color: 'white', border: 'none', fontWeight: 800, cursor: maintenanceUpdating ? 'not-allowed' : 'pointer', fontSize: '0.875rem' }}>
                            {maintenanceUpdating ? '⏳ Updating...' : '✅ Update Request'}
                          </button>
                        </div>

                        {/* Existing admin note display */}
                        {selectedMaintenance.adminNote && (
                          <div style={{ marginTop: '0.875rem', background: '#EEF2FF', borderRadius: 10, padding: '0.75rem', fontSize: '0.78rem', color: 'var(--indigo)', borderLeft: '3px solid var(--indigo)' }}>
                            <div style={{ fontWeight: 700, marginBottom: 3 }}>📝 Current Admin Note:</div>
                            {selectedMaintenance.adminNote}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })()}

        {/* MODALS */}
        {modal === 'pg' && (
            <Modal title="Add New PG" onClose={closeModal}>
              {formError && <div className="alert alert-error">{formError}</div>}
              {formSuccess && <div className="alert alert-success">{formSuccess}</div>}
              <form onSubmit={handleCreatePg}>
                <F label="PG Name *"><input className="form-input" placeholder="e.g. Sunrise PG" value={pgForm.name} onChange={e => setPgForm({ ...pgForm, name: e.target.value })} required /></F>
                <F label="Address *"><input className="form-input" placeholder="Street address" value={pgForm.address} onChange={e => setPgForm({ ...pgForm, address: e.target.value })} required /></F>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <F label="City *"><input className="form-input" placeholder="Mumbai" value={pgForm.city} onChange={e => setPgForm({ ...pgForm, city: e.target.value })} required /></F>
                  <F label="Price/Bed (₹) *"><input type="number" className="form-input" placeholder="8000" value={pgForm.price} onChange={e => setPgForm({ ...pgForm, price: e.target.value })} min="0" required /></F>
                </div>
                <F label="Category *">
                  <select className="form-select" value={pgForm.categoryId} onChange={e => setPgForm({ ...pgForm, categoryId: e.target.value })} required>
                    <option value="">-- Select Category --</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </F>
                <F label="Description"><textarea className="form-input" rows={3} placeholder="Describe facilities..." value={pgForm.description} onChange={e => setPgForm({ ...pgForm, description: e.target.value })} style={{ resize: 'vertical' }} /></F>

                {/* ✅ Amenities section in PG create form */}
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--deep)', display: 'block', marginBottom: '0.5rem' }}>
                    ✨ Amenities (Optional)
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.5rem' }}>
                    {COMMON_AMENITIES.map(a => {
                      const sel = (pgForm.amenities || []).includes(a)
                      return (
                          <button type="button" key={a}
                                  onClick={() => setPgForm(prev => ({
                                    ...prev,
                                    amenities: sel ? prev.amenities.filter(x => x !== a) : [...(prev.amenities || []), a]
                                  }))}
                                  style={{
                                    background: sel ? 'linear-gradient(135deg,#7C3AED,#A78BFA)' : '#F3F4F6',
                                    color: sel ? 'white' : '#374151',
                                    border: sel ? 'none' : '1px solid #E5E7EB',
                                    borderRadius: 20, padding: '4px 10px',
                                    fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                                    boxShadow: sel ? '0 2px 8px rgba(124,58,237,0.3)' : 'none',
                                    transition: 'all 0.15s'
                                  }}
                          >{sel ? '✓ ' : ''}{a}</button>
                      )
                    })}
                  </div>
                  {(pgForm.amenities || []).length > 0 && (
                      <p style={{ fontSize: '11px', color: '#7C3AED', fontWeight: 600 }}>
                        {(pgForm.amenities || []).length} amenities selected
                      </p>
                  )}
                </div>

                <Btn loading={formLoading} label="Create PG" />
              </form>
            </Modal>
        )}

        {/* ✅ SUPERADMIN — Edit kisi bhi PG ka modal */}
        {modal === 'pg-edit' && pgEditForm.id && (
            <Modal title="✏️ Edit PG (SuperAdmin)" onClose={closeModal}>
              {formError && <div className="alert alert-error">{formError}</div>}
              {formSuccess && <div className="alert alert-success">{formSuccess}</div>}
              <form onSubmit={(e) => {
                e.preventDefault()
                submit(async () => {
                  await api.put(`/pg/superadmin/${pgEditForm.id}`, {
                    name: pgEditForm.name,
                    address: pgEditForm.address,
                    city: pgEditForm.city,
                    price: parseFloat(pgEditForm.price),
                    description: pgEditForm.description,
                    categoryId: parseInt(pgEditForm.categoryId),
                    amenities: pgEditForm.amenities || [],
                  })
                  setFormSuccess('PG updated successfully! ✓')
                  fetchPgs()
                  setTimeout(closeModal, 1000)
                })
              }}>
                <F label="PG Name *">
                  <input className="form-input" value={pgEditForm.name}
                    onChange={e => setPgEditForm({...pgEditForm, name: e.target.value})} required />
                </F>
                <F label="Address *">
                  <input className="form-input" value={pgEditForm.address}
                    onChange={e => setPgEditForm({...pgEditForm, address: e.target.value})} required />
                </F>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <F label="City *">
                    <input className="form-input" value={pgEditForm.city}
                      onChange={e => setPgEditForm({...pgEditForm, city: e.target.value})} required />
                  </F>
                  <F label="Price/Bed (₹) *">
                    <input type="number" className="form-input" value={pgEditForm.price}
                      onChange={e => setPgEditForm({...pgEditForm, price: e.target.value})} min="0" required />
                  </F>
                </div>
                <F label="Category *">
                  <select className="form-select" value={pgEditForm.categoryId}
                    onChange={e => setPgEditForm({...pgEditForm, categoryId: e.target.value})} required>
                    <option value="">-- Select Category --</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </F>
                <F label="Description">
                  <textarea className="form-input" rows={3} value={pgEditForm.description}
                    onChange={e => setPgEditForm({...pgEditForm, description: e.target.value})}
                    style={{ resize: 'vertical' }} />
                </F>

                {/* Amenities */}
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ fontSize: '13px', fontWeight: 700, color: 'var(--deep)', display: 'block', marginBottom: '0.5rem' }}>
                    ✨ Amenities (Optional)
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.5rem' }}>
                    {COMMON_AMENITIES.map(a => {
                      const sel = (pgEditForm.amenities || []).includes(a)
                      return (
                        <button type="button" key={a}
                          onClick={() => setPgEditForm(prev => ({
                            ...prev,
                            amenities: sel
                              ? prev.amenities.filter(x => x !== a)
                              : [...(prev.amenities || []), a]
                          }))}
                          style={{
                            background: sel ? 'linear-gradient(135deg,#7C3AED,#A78BFA)' : '#F3F4F6',
                            color: sel ? 'white' : '#374151',
                            border: sel ? 'none' : '1px solid #E5E7EB',
                            borderRadius: 20, padding: '4px 10px',
                            fontSize: '11px', fontWeight: 600, cursor: 'pointer',
                            boxShadow: sel ? '0 2px 8px rgba(124,58,237,0.3)' : 'none',
                            transition: 'all 0.15s'
                          }}
                        >{sel ? '✓ ' : ''}{a}</button>
                      )
                    })}
                  </div>
                  {(pgEditForm.amenities || []).length > 0 && (
                    <p style={{ fontSize: '11px', color: '#7C3AED', fontWeight: 600 }}>
                      {(pgEditForm.amenities || []).length} amenities selected
                    </p>
                  )}
                </div>

                <Btn loading={formLoading} label="Update PG" />
              </form>
            </Modal>
        )}

        {modal === 'cat' && (
            <Modal title="Add Category" onClose={closeModal}>
              {formError && <div className="alert alert-error">{formError}</div>}
              <form onSubmit={handleCreateCat}>
                <F label="Category Name *"><input className="form-input" placeholder="e.g. Boys PG, Girls PG, Co-ed" value={catForm} onChange={e => setCatForm(e.target.value)} required /></F>
                <Btn loading={formLoading} label="Create Category" />
              </form>
            </Modal>
        )}

        {modal === 'room' && selectedPg && (
            <Modal title={`Add Room — ${selectedPg.name}`} onClose={closeModal}>
              {formError && <div className="alert alert-error">{formError}</div>}
              {formSuccess && <div className="alert alert-success">{formSuccess}</div>}
              <form onSubmit={handleCreateRoom}>
                <F label="Room Number *"><input className="form-input" placeholder="101, A1..." value={roomForm.roomNumber} onChange={e => setRoomForm({ ...roomForm, roomNumber: e.target.value })} required /></F>
                <F label="Capacity (Total Beds in Room)">
                  <input type="number" className="form-input" value={roomForm.capacity} onChange={e => setRoomForm({ ...roomForm, capacity: e.target.value })} min="1" required />
                  <p style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '4px' }}>Available beds are set automatically based on capacity and will decrease upon booking.</p>
                </F>
                <F label="Price/Bed (₹) *"><input type="number" className="form-input" placeholder="5000" value={roomForm.price} onChange={e => setRoomForm({ ...roomForm, price: e.target.value })} min="0" required /></F>
                <Btn loading={formLoading} label="Add Room" />
              </form>
            </Modal>
        )}

        {modal === 'bed' && selectedRoomForBed && (
            <Modal title={`Add Bed — Room ${selectedRoomForBed.roomNumber}`} onClose={closeModal}>
              {formError && <div className="alert alert-error">{formError}</div>}
              {formSuccess && <div className="alert alert-success">{formSuccess}</div>}
              <form onSubmit={handleCreateBed}>
                <F label="Bed Number *"><input className="form-input" placeholder="A, B, 1, 2..." value={bedForm.bedNumber} onChange={e => setBedForm({ ...bedForm, bedNumber: e.target.value })} required /></F>
                <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '1rem' }}>New beds are created with AVAILABLE status.</p>
                <Btn loading={formLoading} label="Add Bed" />
              </form>
            </Modal>
        )}

        {modal === 'edit-room' && editRoomForm.id && (
            <Modal title={`Edit Room — ${editRoomForm.roomNumber}`} onClose={closeModal}>
              {formError && <div className="alert alert-error">{formError}</div>}
              {formSuccess && <div className="alert alert-success">{formSuccess}</div>}
              <form onSubmit={handleUpdateRoom}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <F label="Room Number *">
                    <input className="form-input" value={editRoomForm.roomNumber}
                           onChange={e => setEditRoomForm({ ...editRoomForm, roomNumber: e.target.value })} required />
                  </F>
                  <F label="Price/Bed (₹) *">
                    <input type="number" className="form-input" value={editRoomForm.price}
                           onChange={e => setEditRoomForm({ ...editRoomForm, price: e.target.value })} min="0" required />
                  </F>
                </div>
                <F label="Capacity (Total Beds)">
                  <input type="number" className="form-input" value={editRoomForm.capacity}
                         onChange={e => setEditRoomForm({ ...editRoomForm, capacity: e.target.value })} min="1" required />
                  <p style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '4px' }}>
                    ⚠️ Capacity cannot be less than existing beds
                  </p>
                </F>
                <Btn loading={formLoading} label="Update Room" />
              </form>
            </Modal>
        )}

        {modal === 'admin' && isSuperAdmin && (
            <Modal title="Create Admin User" onClose={closeModal}>
              {formError && <div className="alert alert-error">{formError}</div>}
              {formSuccess && <div className="alert alert-success">{formSuccess}</div>}
              <form onSubmit={handleCreateAdmin}>
                <F label="Full Name *"><input className="form-input" placeholder="Admin Name" value={adminForm.name} onChange={e => setAdminForm({ ...adminForm, name: e.target.value })} required /></F>
                <F label="Email *"><input type="email" className="form-input" placeholder="admin@example.com" value={adminForm.email} onChange={e => setAdminForm({ ...adminForm, email: e.target.value })} required /></F>
                <F label="Phone *"><input type="tel" className="form-input" placeholder="9876543210" value={adminForm.phone || ''} onChange={e => setAdminForm({ ...adminForm, phone: e.target.value })} required /></F>
                <F label="Password *"><input type="password" className="form-input" placeholder="Min 6 characters" value={adminForm.password} onChange={e => setAdminForm({ ...adminForm, password: e.target.value })} required minLength={6} /></F>
                <F label="Role">
                  <select className="form-select" value={adminForm.role} onChange={e => setAdminForm({ ...adminForm, role: e.target.value })}>
                    <option value="ROLE_ADMIN">Admin</option>
                    <option value="ROLE_SUPER_ADMIN">Super Admin (max 3)</option>
                  </select>
                </F>
                <Btn loading={formLoading} label="Create Admin" />
              </form>
            </Modal>
        )}

        {/* ✅ AMENITY MODAL */}
        {modal === 'amenity' && amenityPg && (
            <div className="modal-overlay" onClick={closeModal}>
              <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 600, width: '95vw', maxHeight: '90vh', overflowY: 'auto' }}>
                {/* Header */}
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem' }}>
                  <div>
                    <h2 style={{ fontSize:'1.1rem', color:'var(--deep)', fontWeight:800 }}>✨ Amenities — {amenityPg.name}</h2>
                    <p style={{ fontSize:'12px', color:'var(--muted)', marginTop:2 }}>Apni PG ki suvidhaon ko select ya type karo</p>
                  </div>
                  <button onClick={closeModal} style={{ background:'none', border:'none', fontSize:'1.5rem', cursor:'pointer', color:'var(--muted)', lineHeight:1 }}>×</button>
                </div>

                {/* Currently Added Amenities */}
                <div style={{ marginBottom:'1.25rem' }}>
                  <div style={{ fontSize:'13px', fontWeight:700, color:'var(--deep)', marginBottom:'0.5rem' }}>
                    Already added until now ({amenityList.length})
                  </div>
                  {amenityList.length === 0 ? (
                      <div style={{ fontSize:'13px', color:'var(--muted)', fontStyle:'italic', padding:'0.75rem', background:'#F9FAFB', borderRadius:10 }}>
                        No amenities have been selected yet
                      </div>
                  ) : (
                      <div style={{ display:'flex', flexWrap:'wrap', gap:'0.4rem', padding:'0.75rem', background:'#F5F3FF', borderRadius:10, border:'1px solid #DDD6FE' }}>
                        {amenityList.map(a => (
                            <span key={a} style={{ background:'#7C3AED', color:'white', borderRadius:20, padding:'4px 10px', fontSize:'12px', fontWeight:600, display:'flex', alignItems:'center', gap:4 }}>
                        {a}
                              <button onClick={() => removeAmenity(a)} style={{ background:'none', border:'none', color:'white', cursor:'pointer', fontSize:'14px', lineHeight:1, padding:0, marginLeft:2 }}>×</button>
                      </span>
                        ))}
                      </div>
                  )}
                </div>

                {/* Predefined Amenities */}
                <div style={{ marginBottom:'1.25rem' }}>
                  <div style={{ fontSize:'13px', fontWeight:700, color:'var(--deep)', marginBottom:'0.5rem' }}>
                    Common Amenities (Click to Add/Remove)
                  </div>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:'0.4rem' }}>
                    {COMMON_AMENITIES.map(a => {
                      const selected = amenityList.includes(a)
                      return (
                          <button
                              key={a}
                              onClick={() => togglePredefinedAmenity(a)}
                              style={{
                                background: selected ? 'linear-gradient(135deg,#7C3AED,#A78BFA)' : '#F3F4F6',
                                color: selected ? 'white' : '#374151',
                                border: selected ? 'none' : '1px solid #E5E7EB',
                                borderRadius: 20,
                                padding: '5px 12px',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'all 0.15s',
                                boxShadow: selected ? '0 2px 8px rgba(124,58,237,0.35)' : 'none'
                              }}
                          >
                            {selected ? '✓ ' : ''}{a}
                          </button>
                      )
                    })}
                  </div>
                </div>

                {/* Custom Amenity Input */}
                <div style={{ marginBottom:'1.25rem' }}>
                  <div style={{ fontSize:'13px', fontWeight:700, color:'var(--deep)', marginBottom:'0.5rem' }}>
                    Custom Amenity Add Karo
                  </div>
                  <div style={{ display:'flex', gap:'0.5rem' }}>
                    <input
                        className="form-input"
                        placeholder="e.g. Swimming Pool, Gym, Lift..."
                        value={amenityInput}
                        onChange={e => setAmenityInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomAmenity() } }}
                        style={{ flex:1 }}
                    />
                    <button
                        className="btn btn-primary btn-sm"
                        style={{ background:'linear-gradient(135deg,#7C3AED,#A78BFA)', whiteSpace:'nowrap' }}
                        onClick={addCustomAmenity}
                    >
                      + Add
                    </button>
                  </div>
                </div>

                {/* Success / Error */}
                {amenitySuccess && <div className="alert alert-success" style={{ marginBottom:'0.75rem', fontSize:'13px' }}>{amenitySuccess}</div>}
                {amenityError   && <div className="alert alert-error"   style={{ marginBottom:'0.75rem', fontSize:'13px' }}>{amenityError}</div>}

                {/* Action Buttons */}
                <div style={{ display:'flex', gap:'0.75rem', justifyContent:'flex-end' }}>
                  <button className="btn btn-ghost" onClick={closeModal}>Cancel</button>
                  <button
                      className="btn btn-primary"
                      style={{ background:'linear-gradient(135deg,#7C3AED,#A78BFA)', boxShadow:'0 4px 12px rgba(124,58,237,0.35)' }}
                      onClick={handleSaveAmenities}
                      disabled={amenityLoading}
                  >
                    {amenityLoading ? 'Saving...' : '💾 Save Amenities'}
                  </button>
                </div>
              </div>
            </div>
        )}

        {/* Confirm Dialog */}
        {confirmDialog && (
            <div className="modal-overlay" onClick={closeConfirm} style={{ zIndex: 2000 }}>
              <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '380px', textAlign: 'center' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>⚠️</div>
                <h3 style={{ color: 'var(--deep)', marginBottom: '10px', fontSize: '1rem' }}>Are you sure?</h3>
                <p style={{ color: 'var(--muted)', fontSize: '0.875rem', marginBottom: '1.5rem', lineHeight: 1.5 }}>
                  {confirmDialog.message}
                </p>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  <button className="btn btn-ghost" onClick={closeConfirm} style={{ minWidth: '100px' }}>Cancel</button>
                  <button className="btn btn-danger" onClick={() => { confirmDialog.onConfirm(); closeConfirm() }} style={{ minWidth: '100px' }}>Confirm</button>
                </div>
              </div>
            </div>
        )}

      </div>
  )
}

function BedList({ roomId, onDelete, pgAdminEmail }) {
  const [beds, setBeds] = useState(null)
  const [expandedBed, setExpandedBed] = useState(null)
  const [cancellingBookingId, setCancellingBookingId] = useState(null)
  const [cancelReason, setCancelReason] = useState('')
  const [cancelLoading, setCancelLoading] = useState(false)
  const [cancelError, setCancelError] = useState('')
  const [cancelSuccess, setCancelSuccess] = useState('')

  const loadBeds = () => {
    api.get('/bed/room/' + roomId + '/details')
        .then(data => setBeds(Array.isArray(data) ? data : []))
        .catch(() => setBeds([]))
  }

  useEffect(() => { loadBeds() }, [roomId])

  const handleDelete = async (bedId) => {
    if (onDelete) {
      await onDelete(bedId)
      setBeds(prev => prev ? prev.filter(b => b.id !== bedId) : [])
    }
  }

  const handleCancelBooking = async (bookingId) => {
    setCancelLoading(true)
    setCancelError('')
    setCancelSuccess('')
    try {
      const reason = cancelReason.trim() || ''
      await api.delete(`/booking/${bookingId}/cancel-by-admin?reason=${encodeURIComponent(reason)}`)
      setCancelSuccess('Booking cancelled! User ko email bhej di gayi hai.')
      setCancellingBookingId(null)
      setCancelReason('')
      setTimeout(() => { loadBeds(); setCancelSuccess('') }, 1500)
    } catch (e) {
      setCancelError(e.message || 'Booking cancel nahi ho saki.')
    } finally {
      setCancelLoading(false)
    }
  }

  const toggleExpand = (bedId) => {
    setExpandedBed(prev => prev === bedId ? null : bedId)
  }

  if (beds === null) return (
      <div style={{ padding: '0.5rem', fontSize: '0.8rem', color: 'var(--muted)' }}>Loading beds...</div>
  )
  if (beds.length === 0) return (
      <div style={{ fontSize: '0.8rem', color: 'var(--muted)', fontStyle: 'italic' }}>No beds yet.</div>
  )

  return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {beds.map(bed => {
          const isBooked = bed.status === 'BOOKED'
          const booking = bed.booking
          const isExpanded = expandedBed === bed.id

          return (
              <div key={bed.id} style={{
                border: `1.5px solid ${isBooked ? '#FECACA' : '#D1FAE5'}`,
                borderRadius: '10px',
                overflow: 'hidden',
                transition: 'box-shadow 0.2s'
              }}>
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '0.5rem 0.75rem',
                  background: isBooked ? '#FFF5F5' : '#F0FFF4',
                  cursor: isBooked ? 'pointer' : 'default'
                }}
                     onClick={() => isBooked && toggleExpand(bed.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span>{isBooked ? '🚫' : '🛏️'}</span>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--deep)' }}>Bed {bed.bedNumber}</span>
                    <span style={{
                      fontSize: '0.65rem', fontWeight: 700, padding: '2px 8px', borderRadius: '20px',
                      background: isBooked ? '#FEE2E2' : '#D1FAE5',
                      color: isBooked ? '#B91C1C' : '#065F46',
                      border: `1px solid ${isBooked ? '#FECACA' : '#A7F3D0'}`
                    }}>
                  {bed.status}
                </span>
                    {isBooked && booking && (
                        <span style={{ fontSize: '0.75rem', color: '#6B7280', marginLeft: '4px' }}>
                    👤 {booking.tenantName}
                  </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {isBooked && booking && (
                        <span style={{
                          fontSize: '0.7rem', color: '#6B7280',
                          transition: 'transform 0.2s',
                          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                          display: 'inline-block'
                        }}>▾ details</span>
                    )}
                    {onDelete && (
                        <button
                            onClick={(e) => { e.stopPropagation(); handleDelete(bed.id) }}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '1rem', lineHeight: 1, padding: '0 2px' }}>×
                        </button>
                    )}
                  </div>
                </div>

                {isBooked && booking && isExpanded && (
                    <div style={{
                      padding: '0.875rem 1rem',
                      background: 'linear-gradient(135deg, #FFF8F5 0%, #F8F9FF 100%)',
                      borderTop: '1px dashed #FECACA',
                      animation: 'fadeIn 0.2s ease'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.875rem', flexWrap: 'wrap' }}>
                        <div style={{
                          width: '40px', height: '40px', borderRadius: '50%',
                          background: 'linear-gradient(135deg, #E8571A, #f4a735)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 800, fontSize: '15px', color: '#fff', flexShrink: 0
                        }}>
                          {booking.tenantName?.[0]?.toUpperCase()}
                        </div>
                        <div style={{ flex: 1, minWidth: '180px' }}>
                          <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--deep)', marginBottom: '8px' }}>
                            {booking.tenantName}
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '6px' }}>
                            {booking.tenantEmail && <InfoChip label="📧 Email" value={booking.tenantEmail} />}
                            {booking.tenantPhone && <InfoChip label="📞 Phone" value={booking.tenantPhone} />}
                            {booking.moveInDate && <InfoChip label="📅 Move-in Date" value={booking.moveInDate} />}
                            {booking.leaseTill && <InfoChip label="📆 Lease Till" value={booking.leaseTill} />}
                            <InfoChip label="📋 Booking Status" value={booking.bookingStatus} highlight={booking.bookingStatus === 'CONFIRMED'} />
                          </div>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <span style={{
                      background: '#ECFDF5', color: '#065F46',
                      border: '1px solid #A7F3D0',
                      borderRadius: '20px', padding: '3px 12px',
                      fontSize: '0.72rem', fontWeight: 700
                    }}>
                      ✅ Active Tenant
                    </span>
                        </div>
                      </div>

                      {/* Cancel Booking Section */}
                      {cancelSuccess && bed.id === expandedBed && (
                          <div style={{ marginTop: '0.75rem', padding: '8px 12px', background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: 8, fontSize: '0.8rem', color: '#065F46', fontWeight: 600 }}>
                            ✅ {cancelSuccess}
                          </div>
                      )}
                      {cancelError && cancellingBookingId === booking.id && (
                          <div style={{ marginTop: '0.75rem', padding: '8px 12px', background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 8, fontSize: '0.8rem', color: '#B91C1C', fontWeight: 600 }}>
                            ❌ {cancelError}
                          </div>
                      )}

                      {cancellingBookingId === booking.id ? (
                          <div style={{ marginTop: '0.875rem', background: '#FFF5F5', border: '1.5px solid #FECACA', borderRadius: 10, padding: '0.875rem' }}>
                            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#B91C1C', marginBottom: '0.5rem' }}>❌ Booking Cancel Karo</div>
                            <div style={{ fontSize: '0.75rem', color: '#6B7280', marginBottom: '0.5rem' }}>User ko automatically email jayegi.</div>
                            <input
                                type="text"
                                placeholder="Reason (optional) — e.g. Non-payment of rent"
                                value={cancelReason}
                                onChange={e => setCancelReason(e.target.value)}
                                style={{ width: '100%', padding: '7px 10px', borderRadius: 8, border: '1.5px solid #FECACA', fontSize: '0.8rem', marginBottom: '0.625rem', boxSizing: 'border-box', outline: 'none' }}
                            />
                            <div style={{ display: 'flex', gap: '8px' }}>
                              <button
                                  onClick={() => { setCancellingBookingId(null); setCancelReason(''); setCancelError('') }}
                                  style={{ flex: 1, padding: '6px 0', borderRadius: 8, border: '1.5px solid #D1D5DB', background: '#F9FAFB', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700, color: '#374151' }}
                              >
                                Nahi, Wapas Jao
                              </button>
                              <button
                                  onClick={() => handleCancelBooking(booking.id)}
                                  disabled={cancelLoading}
                                  style={{ flex: 1, padding: '6px 0', borderRadius: 8, border: 'none', background: cancelLoading ? '#FCA5A5' : 'linear-gradient(135deg,#EF4444,#B91C1C)', cursor: cancelLoading ? 'not-allowed' : 'pointer', fontSize: '0.8rem', fontWeight: 700, color: 'white' }}
                              >
                                {cancelLoading ? 'Cancelling...' : '❌ Confirm Cancel'}
                              </button>
                            </div>
                          </div>
                      ) : (
                          <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'flex-end' }}>
                            <button
                                onClick={() => { setCancellingBookingId(booking.id); setCancelError(''); setCancelSuccess('') }}
                                style={{ padding: '5px 14px', borderRadius: 20, border: '1.5px solid #FECACA', background: '#FFF5F5', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700, color: '#B91C1C', display: 'flex', alignItems: 'center', gap: 5 }}
                            >
                              ❌ Cancel Booking
                            </button>
                          </div>
                      )}
                    </div>
                )}
              </div>
          )
        })}
        <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:translateY(0); } }`}</style>
      </div>
  )
}

// ══════════════════════════════════════════════════════════════════
// 📸 PgImagesTab — Full drag-drop image manager for Admin + SuperAdmin
// ══════════════════════════════════════════════════════════════════
function PgImagesTab({
  pgs, imagePg, setImagePg,
  pgImages, setPgImages,
  imageLoading, setImageLoading,
  imageUploading, setImageUploading,
  imageError, setImageError,
  imageSuccess, setImageSuccess,
  dragOver, setDragOver,
  isSuperAdmin,
}) {
  // Load images when a PG is selected
  const loadImages = async (pg) => {
    setImagePg(pg)
    setImageError('')
    setImageSuccess('')
    setImageLoading(true)
    try {
      // Images already come with PG data — use pg.images directly
      const imgs = Array.isArray(pg.images) ? pg.images : []
      setPgImages(imgs)
    } catch {
      setImageError('Images load karne mein error aaya.')
      setPgImages([])
    } finally {
      setImageLoading(false)
    }
  }

  // Convert File → Base64 data URL
  const fileToBase64 = (file) => new Promise((resolve, reject) => {
    if (file.size > 5 * 1024 * 1024) { reject(new Error(`${file.name} bahut badi hai. Max 5MB allowed.`)); return }
    if (!file.type.startsWith('image/')) { reject(new Error(`${file.name} image nahi hai.`)); return }
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('File read error'))
    reader.readAsDataURL(file)
  })

  // Handle files selected (from input or drag-drop)
  const handleFiles = async (files) => {
    if (!imagePg) { setImageError('Pehle ek PG select karo.'); return }
    if (pgImages.length >= 10) { setImageError('Max 10 images allowed. Pehle kuch delete karo.'); return }

    const fileArr = Array.from(files)
    const remaining = 10 - pgImages.length
    const toProcess = fileArr.slice(0, remaining)

    if (fileArr.length > remaining) {
      setImageError(`Sirf ${remaining} aur images add kar sakte ho (max 10). ${fileArr.length - remaining} files skip ki gayi.`)
    } else {
      setImageError('')
    }

    setImageUploading(true)
    setImageSuccess('')
    try {
      const base64List = await Promise.all(toProcess.map(fileToBase64))

      // SuperAdmin — alag endpoint use karta hai (no ownership check)
      const uploadEndpoint = isSuperAdmin
        ? `/pg/superadmin/${imagePg.id}/images`
        : `/pg/admin/${imagePg.id}/images`
      const res = await api.post(uploadEndpoint, { images: base64List })

      // Update local state
      const newImages = [...pgImages, ...base64List]
      setPgImages(newImages)

      // Update imagePg object too
      setImagePg(prev => ({ ...prev, images: newImages }))

      setImageSuccess(`✅ ${base64List.length} image(s) upload ho gayi!`)
    } catch (err) {
      setImageError(err.message || 'Upload fail ho gaya. Try again.')
    } finally {
      setImageUploading(false)
    }
  }

  // Delete image by index
  const handleDeleteImage = async (index) => {
    if (!imagePg) return
    if (!window.confirm('Is image ko delete karna chahte ho?')) return
    setImageUploading(true)
    setImageError('')
    setImageSuccess('')
    try {
      // SuperAdmin — alag endpoint (no ownership check)
      const deleteEndpoint = isSuperAdmin
        ? `/pg/superadmin/${imagePg.id}/images/${index}`
        : `/pg/admin/${imagePg.id}/images/${index}`
      await api.delete(deleteEndpoint)
      const newImages = pgImages.filter((_, i) => i !== index)
      setPgImages(newImages)
      setImagePg(prev => ({ ...prev, images: newImages }))
      setImageSuccess('🗑️ Image delete ho gayi.')
    } catch (err) {
      setImageError(err.message || 'Delete fail ho gaya.')
    } finally {
      setImageUploading(false)
    }
  }

  const pgGrads = [
    'linear-gradient(135deg,#FF6B2B,#FF9B5E)',
    'linear-gradient(135deg,#3D2EAC,#7C5CF6)',
    'linear-gradient(135deg,#00B4A6,#26D4C4)',
    'linear-gradient(135deg,#F43F5E,#FB7185)',
    'linear-gradient(135deg,#F59E0B,#FBBF24)',
  ]

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', color: 'var(--deep)', fontWeight: 800, fontFamily: 'var(--font-display)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          📸 PG Images Manager
          {isSuperAdmin && (
            <span style={{ fontSize: '0.7rem', background: 'linear-gradient(135deg,#3D2EAC,#7C5CF6)', color: 'white', padding: '2px 10px', borderRadius: 20, fontWeight: 700, letterSpacing: 0.5 }}>
              👑 SUPERADMIN — All PGs
            </span>
          )}
        </h2>
        <p style={{ color: 'var(--muted)', fontSize: '0.82rem', marginTop: 4 }}>
          {isSuperAdmin
            ? 'SuperAdmin: Kisi bhi PG ki images upload/delete kar sakte ho (max 10 per PG, 5MB per image)'
            : 'Select your PG and upload its photos (max 10 per PG, 5MB per image)'}
        </p>
      </div>

      {pgs.length === 0 ? (
        <div className="empty-state">
          <div className="emoji">🏠</div>
          <h3>Please create a PG first to continue</h3>
          <p style={{ color: 'var(--muted)', fontSize: 13 }}>You can upload images after creating the PG.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '1.5rem', alignItems: 'start' }}>

          {/* ── Left: PG Selector ── */}
          <div style={{
            background: 'linear-gradient(160deg,#1A1040,#2D1B6E)',
            borderRadius: 20, padding: '0.75rem',
            maxHeight: '70vh', overflowY: 'auto',
            boxShadow: '0 8px 32px rgba(61,46,172,0.3)'
          }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'rgba(255,255,255,0.5)', padding: '0.5rem 0.75rem 0.75rem' }}>
              📷 SELECT PG
            </div>
            {pgs.map((pg, i) => {
              const isSelected = imagePg?.id === pg.id
              return (
                <div key={pg.id} onClick={() => loadImages(pg)}
                  style={{
                    padding: '0.875rem 0.75rem', borderRadius: 12, cursor: 'pointer', marginBottom: '0.3rem',
                    background: isSelected ? pgGrads[i % pgGrads.length] : 'rgba(255,255,255,0.06)',
                    border: isSelected ? 'none' : '1px solid rgba(255,255,255,0.08)',
                    transition: 'all 0.2s',
                    boxShadow: isSelected ? '0 4px 16px rgba(0,0,0,0.3)' : 'none',
                  }}
                  onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.12)' }}
                  onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = 'rgba(255,255,255,0.06)' }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'white' }}>{pg.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>
                    📍 {pg.city}
                  </div>
                  <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.45)', marginTop: 2 }}>
                    🖼️ {Array.isArray(pg.images) ? pg.images.length : 0}/10 images
                  </div>
                </div>
              )
            })}
          </div>

          {/* ── Right: Upload Panel ── */}
          <div>
            {!imagePg ? (
              <div style={{
                padding: '4rem 2rem', textAlign: 'center',
                background: 'linear-gradient(135deg,#F0EEFF,#EDE9FF)',
                borderRadius: 20, color: 'var(--indigo)', fontWeight: 600,
                border: '2px dashed #C4BFF5'
              }}>
                ← Select your PG to upload images
              </div>
            ) : (
              <div>
                {/* PG Name Header */}
                <div style={{
                  background: 'linear-gradient(135deg,#3D2EAC,#7C5CF6)',
                  borderRadius: 16, padding: '1rem 1.25rem',
                  marginBottom: '1.25rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                }}>
                  <div>
                    <div style={{ fontWeight: 800, color: 'white', fontSize: '1rem' }}>📍 {imagePg.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)', marginTop: 2 }}>
                      {pgImages.length}/10 images uploaded
                    </div>
                  </div>
                  <div style={{
                    background: pgImages.length >= 10 ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.2)',
                    borderRadius: 50, padding: '4px 14px',
                    fontSize: '0.75rem', fontWeight: 700, color: 'white'
                  }}>
                    {pgImages.length >= 10 ? '🔴 Full' : `${10 - pgImages.length} slots left`}
                  </div>
                </div>

                {/* Alerts */}
                {imageError && (
                  <div style={{
                    background: '#FEF2F2', border: '1px solid #FECACA',
                    borderRadius: 10, padding: '0.75rem 1rem',
                    color: '#B91C1C', fontSize: '0.85rem', marginBottom: '1rem',
                    display: 'flex', alignItems: 'center', gap: 8
                  }}>
                    ⚠️ {imageError}
                    <button onClick={() => setImageError('')} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: '#B91C1C' }}>×</button>
                  </div>
                )}
                {imageSuccess && (
                  <div style={{
                    background: '#F0FDF4', border: '1px solid #BBF7D0',
                    borderRadius: 10, padding: '0.75rem 1rem',
                    color: '#166534', fontSize: '0.85rem', marginBottom: '1rem'
                  }}>
                    {imageSuccess}
                  </div>
                )}

                {/* Drag-Drop Upload Zone */}
                {pgImages.length < 10 && (
                  <div
                    onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={e => {
                      e.preventDefault(); setDragOver(false)
                      handleFiles(e.dataTransfer.files)
                    }}
                    style={{
                      border: `2px dashed ${dragOver ? '#7C5CF6' : '#C4BFF5'}`,
                      borderRadius: 16,
                      padding: '2.5rem 1.5rem',
                      textAlign: 'center',
                      background: dragOver ? 'rgba(124,92,246,0.06)' : 'linear-gradient(135deg,#F5F3FF,#EDE9FF)',
                      transition: 'all 0.2s',
                      marginBottom: '1.5rem',
                      cursor: 'pointer',
                      position: 'relative',
                    }}
                    onClick={() => document.getElementById('pg-image-input').click()}
                  >
                    <input
                      id="pg-image-input"
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/jpg"
                      multiple
                      style={{ display: 'none' }}
                      onChange={e => handleFiles(e.target.files)}
                    />
                    {imageUploading ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="spinner" style={{ width: 36, height: 36, borderTopColor: '#7C5CF6', borderColor: '#DDD6FE' }} />
                        <div style={{ color: '#7C5CF6', fontWeight: 700, fontSize: '0.9rem' }}>Uploading images...</div>
                      </div>
                    ) : (
                      <>
                        <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>
                          {dragOver ? '📂' : '📸'}
                        </div>
                        <div style={{ fontWeight: 800, color: '#3D2EAC', fontSize: '1rem', marginBottom: '0.4rem' }}>
                          {dragOver ? 'Yahan drop karo!' : 'Click ya Drag & Drop karo'}
                        </div>
                        <div style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>
                          JPG, PNG, WebP — Max 5MB per image
                        </div>
                        <div style={{
                          display: 'inline-block', marginTop: '1rem',
                          background: 'linear-gradient(135deg,#3D2EAC,#7C5CF6)',
                          color: 'white', padding: '0.5rem 1.5rem',
                          borderRadius: 50, fontSize: '0.82rem', fontWeight: 700,
                          boxShadow: '0 4px 14px rgba(61,46,172,0.35)'
                        }}>
                          + Choose Images
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Images Grid */}
                {imageLoading ? (
                  <div className="loading-state"><div className="spinner" /></div>
                ) : pgImages.length === 0 ? (
                  <div style={{
                    padding: '2rem', textAlign: 'center',
                    color: 'var(--muted)', fontSize: '0.875rem',
                    background: 'rgba(0,0,0,0.02)', borderRadius: 12,
                    border: '1px dashed var(--border)'
                  }}>
                    🖼️No images yet. Upload them from above!
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--deep)', marginBottom: '0.75rem' }}>
                      🖼️ Uploaded Images ({pgImages.length}/10)
                    </div>
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
                      gap: '0.875rem'
                    }}>
                      {pgImages.map((imgSrc, idx) => (
                        <div key={idx} style={{
                          position: 'relative', borderRadius: 14, overflow: 'hidden',
                          boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                          border: '2px solid white',
                          aspectRatio: '4/3',
                          background: '#F3F4F6',
                          transition: 'transform 0.2s',
                        }}
                          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.03)'}
                          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                        >
                          <img
                            src={imgSrc}
                            alt={`PG Image ${idx + 1}`}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                            onError={e => { e.target.style.display = 'none' }}
                          />
                          {/* Image number badge */}
                          <div style={{
                            position: 'absolute', top: 6, left: 6,
                            background: 'rgba(0,0,0,0.55)', color: 'white',
                            borderRadius: 20, padding: '2px 8px',
                            fontSize: '0.65rem', fontWeight: 700
                          }}>
                            #{idx + 1}
                          </div>
                          {/* Delete button */}
                          <button
                            onClick={() => handleDeleteImage(idx)}
                            disabled={imageUploading}
                            style={{
                              position: 'absolute', top: 6, right: 6,
                              background: 'rgba(220,38,38,0.85)',
                              border: 'none', borderRadius: 20,
                              width: 26, height: 26, cursor: 'pointer',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '0.75rem', color: 'white', fontWeight: 700,
                              boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                              transition: 'background 0.15s',
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(185,28,28,0.95)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'rgba(220,38,38,0.85)'}
                            title="Delete image"
                          >
                            🗑️
                          </button>
                          {/* Cover badge for first image */}
                          {idx === 0 && (
                            <div style={{
                              position: 'absolute', bottom: 6, left: 6,
                              background: 'linear-gradient(135deg,#FF6B2B,#FF9B5E)',
                              color: 'white', borderRadius: 20,
                              padding: '2px 8px', fontSize: '0.62rem', fontWeight: 800
                            }}>
                              ⭐ Cover
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                    <p style={{ color: 'var(--muted)', fontSize: '0.72rem', marginTop: '0.75rem' }}>
                      💡The first image automatically becomes the cover photo. The order will update after deletion.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}


function InfoChip({ label, value, highlight }) {
  return (
      <div style={{ background: '#fff', border: '1px solid #E5E7EB', borderRadius: '8px', padding: '5px 10px' }}>
        <div style={{ fontSize: '0.62rem', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
        <div style={{ fontSize: '0.78rem', fontWeight: 700, marginTop: '2px', color: highlight ? '#065F46' : 'var(--deep)' }}>{value}</div>
      </div>
  )
}

function Modal({ title, onClose, children }) {
  return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2>{title}</h2>
            <button className="modal-close" onClick={onClose}>×</button>
          </div>
          <div className="modal-body">{children}</div>
        </div>
      </div>
  )
}

function F({ label, children }) {
  return (
      <div className="form-group">
        <label className="form-label">{label}</label>
        {children}
      </div>
  )
}

function Btn({ loading, label }) {
  return (
      <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
        {loading ? <><span className="spinner" style={{ width: 18, height: 18 }} /> Processing...</> : label}
      </button>
  )
}