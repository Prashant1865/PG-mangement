// ✅ Relative URLs use karo — Vite proxy handle karega
// Mobile + desktop dono pe kaam karega same WiFi pe
const BASE_URL = import.meta.env.VITE_API_BASE_URL || ""

// ─── Cache ────────────────────────────────────────────────────────────────────
const cache = new Map()

// Different TTLs for different data types
const CACHE_TTL = {
  '/category':               5 * 60 * 1000,  // 5 min — rarely changes
  '/pg':                     2 * 60 * 1000,  // 2 min — PG listings (saare)
  '/pg/admin/my-pgs':        2 * 60 * 1000,  // 2 min — Admin ke apne PGs
  '/room/pg/':               2 * 60 * 1000,  // 2 min — room data
  '/bed/room/':              60 * 1000,       // 1 min — bed availability
  '/review/pg/':             3 * 60 * 1000,  // 3 min — reviews
  '/admin/dashboard/stats':  90 * 1000,       // 90s — stats
  '/admin/dashboard/charts': 90 * 1000,       // 90s — charts
  '/booking/user/':          30 * 1000,       // 30s — user bookings
  '/complaint/':             30 * 1000,       // 30s — complaints
  '/pg/':                    2 * 60 * 1000,  // 2 min — single PG
}

const getTTL = (path) => {
  for (const [prefix, ttl] of Object.entries(CACHE_TTL)) {
    if (path.startsWith(prefix)) return ttl
  }
  return 0
}

const getCached = (key) => {
  const entry = cache.get(key)
  if (!entry) return null
  if (Date.now() - entry.time < entry.ttl) return entry.data
  cache.delete(key)
  return null
}

const setCached = (key, data, ttl) => {
  cache.set(key, { data, time: Date.now(), ttl })
}

export const clearCache = (pattern) => {
  if (!pattern) { cache.clear(); return }
  for (const key of cache.keys()) {
    if (key.includes(pattern)) cache.delete(key)
  }
}

// ─── In-flight deduplication ──────────────────────────────────────────────────
const inFlight = new Map()

// ─── Auth helpers ─────────────────────────────────────────────────────────────
const getHeaders = () => {
  try {
    const user = JSON.parse(localStorage.getItem('pgUser') || '{}')
    return {
      'Content-Type': 'application/json',
      ...(user.token ? { Authorization: `Bearer ${user.token}` } : {}),
    }
  } catch { return { 'Content-Type': 'application/json' } }
}

const handleUnauthorized = () => {
  localStorage.removeItem('pgUser')
  localStorage.removeItem('pgCurrentPage')
  localStorage.removeItem('pgSelectedPgId')
  window.location.href = '/login'
}

const parseResponse = async (res) => {
  if (res.status === 401) { handleUnauthorized(); throw new Error('Session expired. Please login again.') }
  if (res.status === 403) throw new Error('Access denied.')
  // 204 No Content — body nahi hogi
  if (res.status === 204) return null
  const text = await res.text()
  // Empty body — success maano
  if (!text || text.trim() === '') return null
  if (!res.ok) {
    try {
      const json = JSON.parse(text)
      throw new Error(json.message || text || `Error ${res.status}`)
    } catch (e) {
      if (e.message && !e.message.startsWith('{')) throw e
      throw new Error(text || `Error ${res.status}`)
    }
  }
  try { return JSON.parse(text) } catch { return text }
}

// ─── API ──────────────────────────────────────────────────────────────────────
export const api = {
  get: (path) => {
    const ttl = getTTL(path)

    // 1. Cache hit
    if (ttl > 0) {
      const cached = getCached(path)
      if (cached !== null) return Promise.resolve(cached)
    }

    // 2. In-flight dedup — same request already ja rahi hai toh wait karo
    if (inFlight.has(path)) return inFlight.get(path)

    const req = fetch(`${BASE_URL}${path}`, { method: 'GET', headers: getHeaders() })
      .then(parseResponse)
      .then(data => {
        if (ttl > 0) setCached(path, data, ttl)
        inFlight.delete(path)
        return data
      })
      .catch(err => {
        inFlight.delete(path)
        throw err
      })

    if (ttl > 0) inFlight.set(path, req)
    return req
  },

  post: (path, body) => {
    if (path.includes('/pg'))        { clearCache('/pg'); clearCache('/pg/admin/my-pgs') }
    if (path.includes('/category'))  clearCache('/category')
    if (path.includes('/review'))    clearCache('/review')
    if (path.includes('/bed'))       { clearCache('/bed'); clearCache('/room/pg/') }
    if (path.includes('/booking'))   { clearCache('/booking/user/'); clearCache('/bed/room/') }
    if (path.includes('/complaint')) clearCache('/complaint/')
    return fetch(`${BASE_URL}${path}`, { method: 'POST', headers: getHeaders(), body: JSON.stringify(body) }).then(parseResponse)
  },

  put: (path, body) => {
    if (path.includes('/pg'))        { clearCache('/pg'); clearCache('/pg/admin/my-pgs') }
    if (path.includes('/category'))  clearCache('/category')
    if (path.includes('/review'))    clearCache('/review')
    if (path.includes('/bed'))       { clearCache('/bed'); clearCache('/room/pg/') }
    if (path.includes('/room'))      { clearCache('/room'); clearCache('/bed/room/') }
    if (path.includes('/booking'))   { clearCache('/booking/user/'); clearCache('/bed/room/') }
    if (path.includes('/complaint')) clearCache('/complaint/')
    return fetch(`${BASE_URL}${path}`, { method: 'PUT', headers: getHeaders(), body: JSON.stringify(body || {}) }).then(parseResponse)
  },

  delete: (path) => {
    clearCache('/pg'); clearCache('/pg/admin/my-pgs')
    clearCache('/category'); clearCache('/review')
    clearCache('/bed'); clearCache('/room'); clearCache('/booking/user/')
    clearCache('/complaint/')
    return fetch(`${BASE_URL}${path}`, { method: 'DELETE', headers: getHeaders() }).then(parseResponse)
  },
}