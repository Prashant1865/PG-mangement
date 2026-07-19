import { useState, useEffect, useRef } from 'react'
import { api } from '../api'


const CARD_GRADS = [
  'linear-gradient(135deg,#3D2EAC,#7C5CF6)',
  'linear-gradient(135deg,#00B4A6,#26D4C4)',
  'linear-gradient(135deg,#FF6B2B,#FF9B5E)',
  'linear-gradient(135deg,#F43F5E,#FB7185)',
  'linear-gradient(135deg,#10B981,#34D399)',
  'linear-gradient(135deg,#F59E0B,#FBBF24)',
]

const AMENITIES_LIST = ['WiFi', 'AC', 'Geyser', 'Laundry', 'Parking', 'CCTV', 'Gym', 'Mess/Food', 'Power Backup', 'RO Water']
const INDIAN_CITIES  = ['Mumbai','Delhi','Pune','Bangalore','Hyderabad','Chennai','Kolkata','Ahmedabad','Jaipur','Lucknow','Noida','Gurgaon','Indore','Bhopal','Nagpur','Surat','Vadodara','Ghaziabad','Patna','Chandigarh']

export default function PgList({ navigate }) {
  const [allPgs, setAllPgs]         = useState([])
  const [displayed, setDisplayed]   = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading]       = useState(true)
  const [searchLoading, setSearchLoading] = useState(false)

  // Filters
  const [city, setCity]             = useState('')
  const [maxPrice, setMaxPrice]     = useState('')
  const [minPrice, setMinPrice]     = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [nameSearch, setNameSearch] = useState('')
  const [sortBy, setSortBy]         = useState('default')
  const [genderFilter, setGenderFilter] = useState('')
  const [selectedAmenities, setSelectedAmenities] = useState([])
  const [minRating, setMinRating]   = useState('')
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [activeFilters, setActiveFilters] = useState(false)

  // City autocomplete
  const [citySuggestions, setCitySuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const cityRef = useRef(null)

  useEffect(() => {
    Promise.all([api.get('/pg'), api.get('/category').catch(() => [])])
        .then(([pg, cat]) => {
          const pgArr = Array.isArray(pg) ? pg : []
          setAllPgs(pgArr)
          setDisplayed(pgArr)
          setCategories(Array.isArray(cat) ? cat : [])
        })
        .finally(() => setLoading(false))
  }, [])

  // City autocomplete
  useEffect(() => {
    if (city.length < 2) { setCitySuggestions([]); return }
    const matches = INDIAN_CITIES.filter(c => c.toLowerCase().startsWith(city.toLowerCase()))
    // Also check from actual PG cities
    const pgCities = [...new Set(allPgs.map(p => p.city).filter(Boolean))]
    const pgMatches = pgCities.filter(c => c.toLowerCase().includes(city.toLowerCase()))
    const combined = [...new Set([...matches, ...pgMatches])].slice(0, 6)
    setCitySuggestions(combined)
    setShowSuggestions(combined.length > 0)
  }, [city, allPgs])

  // Close suggestions on outside click
  useEffect(() => {
    const handler = (e) => { if (cityRef.current && !cityRef.current.contains(e.target)) setShowSuggestions(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const applyFilters = (pgs) => {
    let result = [...pgs]

    // Name search
    if (nameSearch.trim()) result = result.filter(p => p.name?.toLowerCase().includes(nameSearch.toLowerCase()))

    // Min price
    if (minPrice) result = result.filter(p => p.price >= Number(minPrice))

    // Max price
    if (maxPrice) result = result.filter(p => p.price <= Number(maxPrice))

    // Category
    if (categoryId) result = result.filter(p => p.category?.id === Number(categoryId))

    // Gender filter — description/category name mein check karo
    if (genderFilter) {
      result = result.filter(p => {
        const text = ((p.description || '') + ' ' + (p.category?.name || '') + ' ' + (p.name || '')).toLowerCase()
        if (genderFilter === 'MALE')   return text.includes('boys') || text.includes('male') || text.includes('gents') || !text.includes('girls')
        if (genderFilter === 'FEMALE') return text.includes('girls') || text.includes('female') || text.includes('ladies')
        return true
      })
    }

    // Amenities filter — description mein check
    if (selectedAmenities.length > 0) {
      result = result.filter(p => {
        const text = (p.description || '').toLowerCase()
        return selectedAmenities.every(a => text.includes(a.toLowerCase()))
      })
    }

    // Sort
    if (sortBy === 'price-low')  result.sort((a, b) => (a.price || 0) - (b.price || 0))
    if (sortBy === 'price-high') result.sort((a, b) => (b.price || 0) - (a.price || 0))
    if (sortBy === 'name-az')    result.sort((a, b) => (a.name || '').localeCompare(b.name || ''))
    if (sortBy === 'name-za')    result.sort((a, b) => (b.name || '').localeCompare(a.name || ''))

    return result
  }

  const handleSearch = async () => {
    setSearchLoading(true)
    setActiveFilters(true)
    try {
      // Sab filters ek hi /search/filter endpoint pe bhejo
      const params = new URLSearchParams()
      if (city.trim())          params.set('city', city.trim())
      if (minPrice)             params.set('minPrice', minPrice)
      if (maxPrice)             params.set('maxPrice', maxPrice)
      if (categoryId)           params.set('categoryId', categoryId)
      if (selectedAmenities.length > 0) params.set('amenities', selectedAmenities.join(','))
      if (minRating)            params.set('minRating', minRating)
      if (sortBy !== 'default') params.set('sortBy', sortBy)

      const hasBackendFilters = city.trim() || minPrice || maxPrice || categoryId ||
                                selectedAmenities.length > 0 || minRating

      let fetchedPgs = hasBackendFilters
        ? await api.get(`/search/filter?${params.toString()}`)
        : allPgs

      const arr = Array.isArray(fetchedPgs) ? fetchedPgs : []

      // Name search aur gender filter — frontend pe apply karo (backend mein nahi hai)
      let result = [...arr]
      if (nameSearch.trim())
        result = result.filter(p => p.name?.toLowerCase().includes(nameSearch.toLowerCase()))
      if (genderFilter) {
        result = result.filter(p => {
          const text = ((p.description || '') + ' ' + (p.category?.name || '') + ' ' + (p.name || '')).toLowerCase()
          if (genderFilter === 'MALE')   return text.includes('boys') || text.includes('male') || text.includes('gents') || !text.includes('girls')
          if (genderFilter === 'FEMALE') return text.includes('girls') || text.includes('female') || text.includes('ladies')
          return true
        })
      }

      setDisplayed(result)
    } catch { setDisplayed([]) }
    finally { setSearchLoading(false) }
  }

  const handleReset = () => {
    setCity(''); setMaxPrice(''); setMinPrice(''); setCategoryId('')
    setNameSearch(''); setSortBy('default'); setGenderFilter('')
    setSelectedAmenities([]); setMinRating(''); setActiveFilters(false)
    setDisplayed(allPgs)
  }

  const toggleAmenity = (a) => {
    setSelectedAmenities(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a])
  }

  const activeFilterCount = [city, maxPrice, minPrice, categoryId, nameSearch, genderFilter, minRating]
      .filter(Boolean).length + selectedAmenities.length + (sortBy !== 'default' ? 1 : 0)

  return (
      <div className="page">
        {/* Header */}
        <div style={{ marginBottom: '1.75rem' }}>
          {/* Back Button */}
          <button onClick={() => navigate('home')} style={{ display:'inline-flex', alignItems:'center', gap:6, background:'#F3F0FF', border:'1.5px solid #DDD6FE', borderRadius:50, padding:'5px 16px', cursor:'pointer', fontSize:'0.8rem', fontWeight:700, color:'var(--purple)', fontFamily:'Nunito,sans-serif', marginBottom:'1rem', transition:'all 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.background='var(--grad-indigo)'; e.currentTarget.style.color='white'; e.currentTarget.style.borderColor='transparent' }}
                  onMouseLeave={e => { e.currentTarget.style.background='#F3F0FF'; e.currentTarget.style.color='var(--purple)'; e.currentTarget.style.borderColor='#DDD6FE' }}>
            ← Back
          </button>
          <div style={{ display:'flex', alignItems:'center', gap:'1rem', flexWrap:'wrap' }}>
            <div>
              <div style={{ display:'inline-block', background:'linear-gradient(135deg,#3D2EAC,#7C5CF6)', borderRadius:50, padding:'0.25rem 1rem', marginBottom:'0.6rem', color:'white', fontSize:'0.75rem', fontWeight:800, letterSpacing:'1px' }}>
                FIND YOUR HOME
              </div>
              <h1 style={{ fontSize:'clamp(1.5rem,4vw,2.2rem)', color:'var(--ink)',fontFamily: "'Plus Jakarta Sans', sans-serif", marginBottom:'0.3rem', letterSpacing:'-0.5px' }}>
                Browse PG Listings
              </h1>
              <p style={{ color:'var(--muted)' }}>Discover comfortable accommodations across India</p>
            </div>
            {/* PG Type Dropdown */}
            <div style={{ marginLeft:'auto' }}>
              <select className="form-select" value={genderFilter} onChange={e => setGenderFilter(e.target.value)}
                      style={{ fontWeight:700, color:'var(--purple)', border:'2px solid #DDD6FE', borderRadius:50, padding:'8px 20px', background:'#F5F3FF', cursor:'pointer', fontSize:'0.85rem', appearance:'none', paddingRight:'2.5rem', backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24'%3E%3Cpath fill='%237C3AED' d='M7 10l5 5 5-5z'/%3E%3C/svg%3E")`, backgroundRepeat:'no-repeat', backgroundPosition:'right 12px center' }}>
                <option value="">🏠 All Types</option>
                <option value="FEMALE">👩 Girls PG</option>
                <option value="MALE">🧑 Boys PG</option>
                <option value="CO-LIVING">🤝 Co-living</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── SEARCH PANEL ── */}
        <div style={{ background:'white', borderRadius:20, padding:'1.5rem', boxShadow:'var(--shadow-lg)', marginBottom:'1.75rem', border:'1px solid var(--border)' }}>

          {/* Row 1 — Main filters */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,180px),1fr))', gap:'0.75rem', marginBottom:'0.875rem' }}>

            {/* City with autocomplete */}
            <div ref={cityRef} style={{ position:'relative' }}>
              <label className="form-label" style={{ fontSize:'0.72rem' }}>🏙️ City</label>
              <input
                  className="form-input" placeholder="Mumbai, Pune..."
                  value={city}
                  onChange={e => { setCity(e.target.value); setShowSuggestions(true) }}
                  onFocus={() => city.length >= 2 && setShowSuggestions(true)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  autoComplete="off"
              />
              {showSuggestions && citySuggestions.length > 0 && (
                  <div style={{ position:'absolute', top:'100%', left:0, right:0, background:'white', border:'1.5px solid #C4BFF5', borderRadius:12, boxShadow:'var(--shadow-lg)', zIndex:100, overflow:'hidden', marginTop:4 }}>
                    {citySuggestions.map(s => (
                        <div key={s} onClick={() => { setCity(s); setShowSuggestions(false) }}
                             style={{ padding:'0.6rem 1rem', cursor:'pointer', fontSize:'0.875rem', fontWeight:500, transition:'background 0.15s' }}
                             onMouseEnter={e => e.currentTarget.style.background='#F0EEFF'}
                             onMouseLeave={e => e.currentTarget.style.background='white'}
                        >
                          📍 {s}
                        </div>
                    ))}
                  </div>
              )}
            </div>

            {/* Name search */}
            <div>
              <label className="form-label" style={{ fontSize:'0.72rem' }}>🔍 PG Name</label>
              <input className="form-input" placeholder="Search by name..." value={nameSearch}
                     onChange={e => setNameSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} />
            </div>

            {/* Max Price */}
            <div>
              <label className="form-label" style={{ fontSize:'0.72rem' }}>💰 Max Price (₹/bed)</label>
              <input className="form-input" type="number" placeholder="15000" value={maxPrice}
                     onChange={e => setMaxPrice(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} />
            </div>

            {/* Category */}
            <div>
              <label className="form-label" style={{ fontSize:'0.72rem' }}>📂 Category</label>
              <select className="form-select" value={categoryId} onChange={e => setCategoryId(e.target.value)}>
                <option value="">All Categories</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            {/* Sort */}
            <div>
              <label className="form-label" style={{ fontSize:'0.72rem' }}>↕️ Sort By</label>
              <select className="form-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="default">Default</option>
                <option value="price-low">Price: Low → High</option>
                <option value="price-high">Price: High → Low</option>
                <option value="rating">⭐ Rating: High → Low</option>
                <option value="name-az">Name: A → Z</option>
                <option value="name-za">Name: Z → A</option>
              </select>
            </div>
          </div>

          {/* Advanced Toggle */}
          <button onClick={() => setShowAdvanced(v => !v)}
                  style={{ background:'none', border:'none', cursor:'pointer', color:'var(--indigo)', fontSize:'0.82rem', fontWeight:700, fontFamily:'var(--font-body)', marginBottom: showAdvanced ? '0.875rem' : 0, display:'flex', alignItems:'center', gap:6 }}>
            {showAdvanced ? '▲' : '▼'} {showAdvanced ? 'Hide' : 'Show'} Advanced Filters
            {activeFilterCount > 0 && <span style={{ background:'var(--grad-indigo)', color:'white', borderRadius:50, padding:'1px 8px', fontSize:'0.7rem' }}>{activeFilterCount}</span>}
          </button>

          {/* Advanced Filters */}
          {showAdvanced && (
              <div style={{ borderTop:'1px solid var(--border)', paddingTop:'1rem', display:'flex', flexDirection:'column', gap:'1rem' }}>

                {/* Row — Min Price + Gender */}
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0.75rem' }}>
                  <div>
                    <label className="form-label" style={{ fontSize:'0.72rem' }}>💵 Min Price (₹/bed)</label>
                    <input className="form-input" type="number" placeholder="3000" value={minPrice}
                           onChange={e => setMinPrice(e.target.value)} />
                  </div>
                  <div>
                    <label className="form-label" style={{ fontSize:'0.72rem' }}>⚧ Gender Preference</label>
                    <select className="form-select" value={genderFilter} onChange={e => setGenderFilter(e.target.value)}>
                      <option value="">All (Boys + Girls)</option>
                      <option value="MALE">🧑 Boys Only</option>
                      <option value="FEMALE">👩 Girls Only</option>
                    </select>
                  </div>
                </div>

                {/* Min Rating */}
                <div>
                  <label className="form-label" style={{ fontSize:'0.72rem' }}>⭐ Min Rating</label>
                  <select className="form-select" value={minRating} onChange={e => setMinRating(e.target.value)}>
                    <option value="">Any Rating</option>
                    <option value="4">4+ Stars ⭐⭐⭐⭐</option>
                    <option value="3">3+ Stars ⭐⭐⭐</option>
                    <option value="2">2+ Stars ⭐⭐</option>
                  </select>
                </div>

                {/* Amenities */}
                <div>
                  <label className="form-label" style={{ fontSize:'0.72rem', marginBottom:'0.5rem' }}>✨ Amenities (select jo chahiye)</label>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:'0.4rem' }}>
                    {AMENITIES_LIST.map(a => {
                      const selected = selectedAmenities.includes(a)
                      return (
                          <button key={a} onClick={() => toggleAmenity(a)}
                                  style={{
                                    padding:'0.3rem 0.875rem', borderRadius:50, fontSize:'0.78rem', fontWeight:700,
                                    cursor:'pointer', border:'1.5px solid', fontFamily:'var(--font-body)',
                                    transition:'all 0.15s',
                                    background: selected ? 'linear-gradient(135deg,#3D2EAC,#7C5CF6)' : 'white',
                                    borderColor: selected ? '#3D2EAC' : '#E5E7EB',
                                    color: selected ? 'white' : 'var(--muted)',
                                    boxShadow: selected ? '0 2px 8px rgba(61,46,172,0.3)' : 'none',
                                  }}>
                            {a}
                          </button>
                      )
                    })}
                  </div>
                </div>
              </div>
          )}

          {/* Action Buttons */}
          <div style={{ display:'flex', gap:'0.6rem', flexWrap:'wrap', alignItems:'center', marginTop:'1rem' }}>
            <button className="btn btn-primary btn-sm" onClick={handleSearch} disabled={searchLoading}
                    style={{ background:'linear-gradient(135deg,#3D2EAC,#7C5CF6)', boxShadow:'0 4px 14px rgba(61,46,172,0.35)' }}>
              {searchLoading
                  ? <><span className="spinner" style={{ width:15, height:15, borderTopColor:'white', borderColor:'rgba(255,255,255,0.3)' }} /> Searching...</>
                  : '🔍 Search PGs'}
            </button>
            {activeFilters && (
                <button className="btn btn-ghost btn-sm" onClick={handleReset}>✕ Reset All</button>
            )}
            {activeFilters && (
                <span style={{ fontSize:'0.82rem', color:'var(--indigo)', fontWeight:800, background:'#EDEAFF', padding:'4px 12px', borderRadius:50, border:'1px solid #C4BFF5' }}>
              {displayed.length} result{displayed.length !== 1 ? 's' : ''}
            </span>
            )}

            {/* Active filter tags */}
            <div style={{ display:'flex', gap:'0.3rem', flexWrap:'wrap' }}>
              {city && <FilterTag label={`📍 ${city}`} onRemove={() => { setCity(''); }} />}
              {genderFilter && <FilterTag label={genderFilter === 'MALE' ? '🧑 Boys' : '👩 Girls'} onRemove={() => setGenderFilter('')} />}
              {sortBy !== 'default' && <FilterTag label={`↕️ ${sortBy}`} onRemove={() => setSortBy('default')} />}
              {selectedAmenities.map(a => <FilterTag key={a} label={a} onRemove={() => toggleAmenity(a)} />)}
            </div>
          </div>
        </div>

        {/* ── RESULTS ── */}
        {loading || searchLoading ? (
            <div className="loading-state"><div className="spinner" /> Loading PGs...</div>
        ) : displayed.length === 0 ? (
            <div className="empty-state">
              <span className="emoji">🔍</span>
              <h3>No PGs Found</h3>
              <p style={{ marginBottom:'1.5rem' }}>Try adjusting your filters.</p>
              <button className="btn btn-primary" onClick={handleReset}>View All PGs</button>
            </div>
        ) : (
            <>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1.25rem', flexWrap:'wrap', gap:'0.5rem' }}>
                <p style={{ color:'var(--muted)', fontSize:'0.82rem', fontWeight:600 }}>
                  Showing <strong style={{ color:'var(--ink)' }}>{displayed.length}</strong> PG{displayed.length !== 1 ? 's' : ''}
                  {city && <> in <strong style={{ color:'var(--indigo)' }}>{city}</strong></>}
                </p>
                {/* Quick sort chips */}
                <div style={{ display:'flex', gap:'0.4rem' }}>
                  {[['default','All'],['price-low','₹ Low'],['price-high','₹ High']].map(([val, label]) => (
                      <button key={val} onClick={() => { setSortBy(val); setDisplayed(applyFilters(displayed)) }}
                              style={{ padding:'4px 12px', borderRadius:50, fontSize:'0.72rem', fontWeight:700, cursor:'pointer', border:'1.5px solid', fontFamily:'var(--font-body)', transition:'all 0.15s',
                                background: sortBy === val ? 'linear-gradient(135deg,#FF6B2B,#FF9B5E)' : 'white',
                                borderColor: sortBy === val ? '#FF6B2B' : '#E5E7EB',
                                color: sortBy === val ? 'white' : 'var(--muted)',
                              }}>
                        {label}
                      </button>
                  ))}
                </div>
              </div>

              <div className="grid-3">
                {displayed.map((pg) => {
                  const desc = (pg.description || '').toLowerCase()
                  const hasWifi = desc.includes('wifi') || desc.includes('wi-fi')
                  const hasAC   = desc.includes('ac') || desc.includes('air') || desc.includes(' a/c')
                  const hasFood = desc.includes('food') || desc.includes('mess') || desc.includes('meal')
                  const hasSingle = desc.includes('single')
                  const hasShared = desc.includes('shared') || desc.includes('double')
                  const availability = hasSingle && hasShared ? 'Single & Shared' : hasSingle ? 'Single' : hasShared ? 'Shared' : null
                  const rating = pg.rating ? parseFloat(pg.rating).toFixed(1) : null

                  return (
                      <div key={pg.id} className="card pg-card" onClick={() => navigate('pg-detail', pg.id)} style={{ border:'none' }}>
                        <div className="pg-card-img" style={{ background: CARD_GRADS[pg.id % CARD_GRADS.length] }}>
                          {Array.isArray(pg.images) && pg.images.length > 0 && (
                            <img src={pg.images[0]} alt={pg.name}
                                 style={{ width:'100%', height:'100%', objectFit:'cover', opacity:0.9 }} />
                          )}
                          <span className="pg-price-badge">₹{pg.price?.toLocaleString()}/bed</span>
                        </div>
                        <div className="pg-card-body">
                          <h3>{pg.name}</h3>
                          <div className="pg-location">📍 {pg.address}, {pg.city}</div>

                          {/* Amenity + Rating chips */}
                          <div style={{ display:'flex', flexWrap:'wrap', gap:'0.35rem', margin:'0.6rem 0' }}>
                            {hasWifi && <span style={{ display:'inline-flex', alignItems:'center', gap:3, background:'#EFF6FF', border:'1px solid #BFDBFE', borderRadius:50, padding:'3px 10px', fontSize:'0.72rem', fontWeight:800, color:'#2563EB' }}>📶 WiFi</span>}
                            {hasAC   && <span style={{ display:'inline-flex', alignItems:'center', gap:3, background:'#F0FDFA', border:'1px solid #99F6E4', borderRadius:50, padding:'3px 10px', fontSize:'0.72rem', fontWeight:800, color:'#0F766E' }}>❄️ AC</span>}
                            {hasFood && <span style={{ display:'inline-flex', alignItems:'center', gap:3, background:'#FFF7ED', border:'1px solid #FED7AA', borderRadius:50, padding:'3px 10px', fontSize:'0.72rem', fontWeight:800, color:'#EA580C' }}>🍽️ Food</span>}
                            {availability && <span style={{ display:'inline-flex', alignItems:'center', gap:3, background:'#F5F3FF', border:'1px solid #DDD6FE', borderRadius:50, padding:'3px 10px', fontSize:'0.72rem', fontWeight:800, color:'#7C3AED' }}>🛏️ {availability}</span>}
                            {rating && <span style={{ display:'inline-flex', alignItems:'center', gap:3, background:'#FFFBEB', border:'1px solid #FDE68A', borderRadius:50, padding:'3px 10px', fontSize:'0.72rem', fontWeight:800, color:'#D97706' }}>⭐ {rating}</span>}
                            {pg.category && <span className="badge badge-purple" style={{ borderRadius:50 }}>{pg.category.name}</span>}
                          </div>

                          {/* High-value icons row */}
                          <div style={{ display:'flex', gap:'0.5rem', marginBottom:'0.65rem' }}>
                            <span title="Bed" style={{ fontSize:'1.2rem', filter: 'drop-shadow(0 1px 3px rgba(61,46,172,0.4))' }}>🛏️</span>
                            <span title="WiFi" style={{ fontSize:'1.2rem', filter: 'drop-shadow(0 1px 3px rgba(37,99,235,0.4))' }}>📶</span>
                            <span title="Food" style={{ fontSize:'1.2rem', filter: 'drop-shadow(0 1px 3px rgba(234,88,12,0.4))' }}>🍽️</span>
                          </div>

                          <p className="pg-desc">{pg.description || 'Comfortable and affordable PG with all amenities.'}</p>
                          <button className="btn btn-primary btn-sm" style={{ width:'100%', justifyContent:'center' }}>
                            View Details →
                          </button>
                        </div>
                      </div>
                  )
                })}
              </div>
            </>
        )}
      </div>
  )
}

// ── Small filter tag chip ─────────────────────────────────────
function FilterTag({ label, onRemove }) {
  return (
      <span style={{ display:'inline-flex', alignItems:'center', gap:4, background:'#EDEAFF', border:'1px solid #C4BFF5', borderRadius:50, padding:'3px 10px', fontSize:'0.72rem', fontWeight:700, color:'var(--indigo)' }}>
      {label}
        <button onClick={e => { e.stopPropagation(); onRemove() }}
                style={{ background:'none', border:'none', cursor:'pointer', color:'var(--indigo)', fontSize:'0.85rem', lineHeight:1, padding:0 }}>×</button>
    </span>
  )
}