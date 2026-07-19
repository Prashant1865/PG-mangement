// ════════════════════════════════════════════════════════════════════════════
// VirtualTourTab.jsx — Admin Dashboard mein 360° Tour Management Tab
//
// Features:
//   ✅ PG select karo (left sidebar)
//   ✅ 360° equirectangular photos upload karo (drag-drop / click)
//   ✅ Har photo ke saath room label customise karo
//   ✅ Live Pannellum preview before saving
//   ✅ Delete individual tour images
//   ✅ SuperAdmin + Admin dono ke liye alag endpoints
//
// Parent (AdminDashboard.jsx) mein add karo:
//   1. Import:   import VirtualTourTab from '../components/VirtualTourTab'
//   2. Tab list mein:  ['virtual-tour', '🔮 360° Tour']  (adminTabs + superAdminTabs)
//   3. Render:
//      {tab === 'virtual-tour' && (
//        <VirtualTourTab pgs={pgs} isSuperAdmin={isSuperAdmin} />
//      )}
// ════════════════════════════════════════════════════════════════════════════

import { useState, useEffect, useRef, useCallback } from 'react'
import { api } from '../api'

// ── Pannellum loader (same helper as VirtualTour360.jsx) ───────────────────
function loadPannellum() {
  return new Promise((resolve) => {
    if (window.pannellum) { resolve(); return }
    if (!document.querySelector('#pannellum-css')) {
      const link = document.createElement('link')
      link.id = 'pannellum-css'; link.rel = 'stylesheet'
      link.href = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.css'
      document.head.appendChild(link)
    }
    if (!document.querySelector('#pannellum-js')) {
      const script = document.createElement('script')
      script.id = 'pannellum-js'
      script.src = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js'
      script.onload = resolve
      document.head.appendChild(script)
    } else {
      const check = setInterval(() => { if (window.pannellum) { clearInterval(check); resolve() } }, 50)
    }
  })
}

// ── Mini Pannellum preview ──────────────────────────────────────────────────
function PanoPreview({ imageUrl, label }) {
  const containerRef = useRef(null)
  const instanceRef  = useRef(null)

  useEffect(() => {
    if (!imageUrl || !containerRef.current) return
    loadPannellum().then(() => {
      if (instanceRef.current) { try { instanceRef.current.destroy() } catch {} }
      instanceRef.current = window.pannellum.viewer(containerRef.current, {
        type:        'equirectangular',
        panorama:    imageUrl,
        autoLoad:    true,
        autoRotate:  -1.5,
        compass:     false,
        showZoomCtrl:false,
        showFullscreenCtrl: false,
        mouseZoom:   false,
        strings: { loadButtonLabel: '360°', loadingLabel: 'Loading...' },
      })
    })
    return () => { if (instanceRef.current) { try { instanceRef.current.destroy() } catch {} instanceRef.current = null } }
  }, [imageUrl])

  return (
    <div style={{ position: 'relative', width: '100%', paddingBottom: '56.25%', borderRadius: 10, overflow: 'hidden', background: '#0d0820' }}>
      <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />
      {label && (
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          background: 'linear-gradient(transparent,rgba(0,0,0,0.7))',
          color: 'white', padding: '8px 12px', fontSize: '0.75rem', fontWeight: 700,
          pointerEvents: 'none',
        }}>
          {label}
        </div>
      )}
    </div>
  )
}

// ── Main Component ──────────────────────────────────────────────────────────
export default function VirtualTourTab({ pgs = [], isSuperAdmin = false }) {
  const [selectedPg,   setSelectedPg]   = useState(null)
  const [tourImages,   setTourImages]   = useState([])   // { label, url } array
  const [loading,      setLoading]      = useState(false)
  const [uploading,    setUploading]    = useState(false)
  const [dragOver,     setDragOver]     = useState(false)
  const [error,        setError]        = useState('')
  const [success,      setSuccess]      = useState('')
  const [previewIdx,   setPreviewIdx]   = useState(null) // full-screen preview index
  const [editLabels,   setEditLabels]   = useState({})  // index → label string
  const [savingLabels, setSavingLabels] = useState(false)

  const MAX_IMAGES = 8

  // ── Load tour images for selected PG ────────────────────────────────────
  const loadTourImages = async (pg) => {
    setSelectedPg(pg)
    setError(''); setSuccess('')
    setLoading(true)
    try {
      const tours = Array.isArray(pg.tourImages) ? pg.tourImages : []
      setTourImages(tours)
      // Init edit labels from existing data
      const labels = {}
      tours.forEach((t, i) => { labels[i] = t.label || '' })
      setEditLabels(labels)
    } catch {
      setError('Tour images load karne mein error.')
      setTourImages([])
    } finally {
      setLoading(false)
    }
  }

  // ── Convert File to base64 ───────────────────────────────────────────────
  const fileToBase64 = (file) => new Promise((resolve, reject) => {
    if (file.size > 15 * 1024 * 1024) { reject(new Error(`${file.name} bahut badi hai. Max 15MB allowed for 360° photos.`)); return }
    if (!file.type.startsWith('image/')) { reject(new Error(`${file.name} image nahi hai.`)); return }
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('File read error'))
    reader.readAsDataURL(file)
  })

  // ── Upload handler ───────────────────────────────────────────────────────
  const handleFiles = async (files) => {
    if (!selectedPg) { setError('Pehle ek PG select karo.'); return }
    const remaining = MAX_IMAGES - tourImages.length
    if (remaining <= 0) { setError(`Max ${MAX_IMAGES} 360° images allowed.`); return }

    const fileArr  = Array.from(files)
    const toProcess = fileArr.slice(0, remaining)
    if (fileArr.length > remaining) {
      setError(`Sirf ${remaining} aur images add kar sakte ho. ${fileArr.length - remaining} skip ki.`)
    } else { setError('') }

    setUploading(true); setSuccess('')
    try {
      const base64List = await Promise.all(toProcess.map(fileToBase64))
      // Create new tourImages with default labels
      const newEntries = base64List.map((url, i) => ({
        label: `Room ${tourImages.length + i + 1}`,
        url,
      }))

      const endpoint = isSuperAdmin
        ? `/pg/superadmin/${selectedPg.id}/tour-images`
        : `/pg/admin/${selectedPg.id}/tour-images`

      await api.post(endpoint, { tourImages: newEntries })

      const updated = [...tourImages, ...newEntries]
      setTourImages(updated)
      setSelectedPg(prev => ({ ...prev, tourImages: updated }))

      // Init edit labels for new entries
      const newLabels = { ...editLabels }
      newEntries.forEach((e, i) => { newLabels[tourImages.length + i] = e.label })
      setEditLabels(newLabels)

      setSuccess(`✅ ${newEntries.length} 360° image(s) upload ho gayi!`)
    } catch (err) {
      setError(err.message || 'Upload fail ho gaya.')
    } finally {
      setUploading(false)
    }
  }

  // ── Save label edits ─────────────────────────────────────────────────────
  const handleSaveLabels = async () => {
    if (!selectedPg) return
    setSavingLabels(true)
    setError(''); setSuccess('')
    try {
      const updated = tourImages.map((t, i) => ({
        ...t,
        label: (editLabels[i] ?? t.label ?? '').trim() || `Room ${i + 1}`,
      }))
      const endpoint = isSuperAdmin
        ? `/pg/superadmin/${selectedPg.id}/tour-images/labels`
        : `/pg/admin/${selectedPg.id}/tour-images/labels`
      await api.put(endpoint, { tourImages: updated })
      setTourImages(updated)
      setSelectedPg(prev => ({ ...prev, tourImages: updated }))
      setSuccess('✅ Room labels save ho gaye!')
    } catch (err) {
      setError(err.message || 'Labels save nahi ho sake.')
    } finally {
      setSavingLabels(false)
    }
  }

  // ── Delete image ─────────────────────────────────────────────────────────
  const handleDelete = async (index) => {
    if (!selectedPg) return
    if (!window.confirm('Is 360° image ko delete karna chahte ho?')) return
    setUploading(true); setError(''); setSuccess('')
    try {
      const endpoint = isSuperAdmin
        ? `/pg/superadmin/${selectedPg.id}/tour-images/${index}`
        : `/pg/admin/${selectedPg.id}/tour-images/${index}`
      await api.delete(endpoint)
      const updated = tourImages.filter((_, i) => i !== index)
      setTourImages(updated)
      setSelectedPg(prev => ({ ...prev, tourImages: updated }))
      // Re-index labels
      const newLabels = {}
      updated.forEach((t, i) => { newLabels[i] = t.label || '' })
      setEditLabels(newLabels)
      setSuccess('🗑️ Image delete ho gayi.')
    } catch (err) {
      setError(err.message || 'Delete fail ho gaya.')
    } finally {
      setUploading(false)
    }
  }

  const pgGrads = [
    'linear-gradient(135deg,#FF6B2B,#FF9B5E)',
    'linear-gradient(135deg,#7C3AED,#A78BFA)',
    'linear-gradient(135deg,#00B4A6,#26D4C4)',
    'linear-gradient(135deg,#F43F5E,#FB7185)',
    'linear-gradient(135deg,#F59E0B,#FBBF24)',
  ]

  return (
    <div>
      {/* ── Header ── */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', color: 'var(--deep)', fontWeight: 800, margin: 0 }}>
            🔮 Virtual Room Tour
          </h2>
          <div style={{
            background:   'linear-gradient(135deg,#7C3AED,#A78BFA)',
            color:        'white',
            borderRadius: 20,
            padding:      '3px 12px',
            fontSize:     '0.72rem',
            fontWeight:   800,
            letterSpacing:'1px',
          }}>
            360° Pannellum
          </div>
          {isSuperAdmin && (
            <span style={{ fontSize: '0.7rem', background: 'linear-gradient(135deg,#3D2EAC,#7C5CF6)', color: 'white', padding: '2px 10px', borderRadius: 20, fontWeight: 700 }}>
              👑 SUPERADMIN
            </span>
          )}
        </div>
        <p style={{ color: 'var(--muted)', fontSize: '0.82rem', margin: 0 }}>
          360° equirectangular photos upload karo — tenants virtual room tour le sakenge (max {MAX_IMAGES} per PG, 15MB per photo)
        </p>

        {/* How-to tip */}
        <div style={{
          marginTop:    '0.875rem',
          background:   'linear-gradient(135deg,#F0EEFF,#EDE9FE)',
          border:       '1px solid #DDD6FE',
          borderRadius: 12,
          padding:      '0.75rem 1rem',
          fontSize:     '0.8rem',
          color:        '#5B21B6',
        }}>
          <strong>💡 Tip:</strong> 360° photos ke liye equirectangular format chahiye hota hai.
          Insta360, Ricoh Theta, ya Google Street View app se photo lo. Regular phone photos kaam nahi karengi!
          &nbsp;&nbsp;
          <a href="https://www.google.com/intl/en/streetview/contacts-tools/products/" target="_blank" rel="noreferrer"
            style={{ color: '#7C3AED', fontWeight: 700, textDecoration: 'underline' }}>
            Free tools yahan →
          </a>
        </div>
      </div>

      {pgs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted)' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🏠</div>
          <h3>Pehle ek PG create karo</h3>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '1.5rem', alignItems: 'start' }}>

          {/* ── Left: PG Selector ── */}
          <div style={{
            background:   'linear-gradient(160deg,#1A1040,#2D1B6E)',
            borderRadius: 20,
            padding:      '0.75rem',
            maxHeight:    '75vh',
            overflowY:    'auto',
            boxShadow:    '0 8px 32px rgba(61,46,172,0.3)',
          }}>
            <div style={{ fontSize:'0.68rem', fontWeight:800, textTransform:'uppercase', letterSpacing:'1.5px', color:'rgba(255,255,255,0.5)', padding:'0.5rem 0.75rem 0.75rem' }}>
              🔮 SELECT PG
            </div>
            {pgs.map((pg, i) => {
              const isSelected = selectedPg?.id === pg.id
              const count = Array.isArray(pg.tourImages) ? pg.tourImages.length : 0
              return (
                <div key={pg.id} onClick={() => loadTourImages(pg)}
                  style={{
                    padding:    '0.875rem 0.75rem',
                    borderRadius: 12,
                    cursor:     'pointer',
                    marginBottom:'0.3rem',
                    background: isSelected ? pgGrads[i % pgGrads.length] : 'rgba(255,255,255,0.06)',
                    border:     isSelected ? 'none' : '1px solid rgba(255,255,255,0.08)',
                    transition: 'all 0.2s',
                    boxShadow:  isSelected ? '0 4px 16px rgba(0,0,0,0.3)' : 'none',
                  }}
                  onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background='rgba(255,255,255,0.12)' }}
                  onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background='rgba(255,255,255,0.06)' }}
                >
                  <div style={{ fontWeight:700, fontSize:'0.875rem', color:'white' }}>{pg.name}</div>
                  <div style={{ fontSize:'0.72rem', color:'rgba(255,255,255,0.6)', marginTop:2 }}>📍 {pg.city}</div>
                  <div style={{ fontSize:'0.68rem', marginTop:4, display:'flex', alignItems:'center', gap:4 }}>
                    {count > 0 ? (
                      <span style={{ background:'rgba(167,139,250,0.35)', color:'#DDD6FE', borderRadius:20, padding:'2px 8px', fontWeight:700 }}>
                        🔮 {count}/{MAX_IMAGES} tours
                      </span>
                    ) : (
                      <span style={{ color:'rgba(255,255,255,0.35)' }}>No 360° tour yet</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* ── Right: Upload + Management Panel ── */}
          <div>
            {!selectedPg ? (
              <div style={{
                padding:    '4rem 2rem',
                textAlign:  'center',
                background: 'linear-gradient(135deg,#F0EEFF,#EDE9FF)',
                borderRadius: 20,
                color:      'var(--indigo)',
                fontWeight: 600,
                border:     '2px dashed #C4BFF5',
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔮</div>
                ← PG select karo to manage 360° tour
              </div>
            ) : (
              <div>
                {/* PG Header */}
                <div style={{
                  background:   'linear-gradient(135deg,#4C1D95,#7C3AED)',
                  borderRadius: 16,
                  padding:      '1rem 1.25rem',
                  marginBottom: '1.25rem',
                  display:      'flex',
                  alignItems:   'center',
                  justifyContent:'space-between',
                }}>
                  <div>
                    <div style={{ fontWeight:800, color:'white', fontSize:'1rem' }}>🔮 {selectedPg.name}</div>
                    <div style={{ fontSize:'0.75rem', color:'rgba(255,255,255,0.7)', marginTop:2 }}>
                      {tourImages.length}/{MAX_IMAGES} 360° images
                    </div>
                  </div>
                  <div style={{
                    background:   tourImages.length >= MAX_IMAGES ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.15)',
                    borderRadius: 50,
                    padding:      '4px 14px',
                    fontSize:     '0.75rem',
                    fontWeight:   700,
                    color:        'white',
                  }}>
                    {tourImages.length >= MAX_IMAGES ? '🔴 Full' : `${MAX_IMAGES - tourImages.length} slots left`}
                  </div>
                </div>

                {/* Alerts */}
                {error && (
                  <div style={{ background:'#FEF2F2', border:'1px solid #FECACA', borderRadius:10, padding:'0.75rem 1rem', color:'#B91C1C', fontSize:'0.85rem', marginBottom:'1rem', display:'flex', alignItems:'center', gap:8 }}>
                    ⚠️ {error}
                    <button onClick={() => setError('')} style={{ marginLeft:'auto', background:'none', border:'none', cursor:'pointer', fontSize:'1rem', color:'#B91C1C' }}>×</button>
                  </div>
                )}
                {success && (
                  <div style={{ background:'#F0FDF4', border:'1px solid #BBF7D0', borderRadius:10, padding:'0.75rem 1rem', color:'#166534', fontSize:'0.85rem', marginBottom:'1rem' }}>
                    {success}
                  </div>
                )}

                {/* Drag-Drop Upload Zone */}
                {tourImages.length < MAX_IMAGES && (
                  <div
                    onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={e => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files) }}
                    onClick={() => document.getElementById('tour-360-input').click()}
                    style={{
                      border:       `2px dashed ${dragOver ? '#7C3AED' : '#C4BFF5'}`,
                      borderRadius: 16,
                      padding:      '2.5rem 1.5rem',
                      textAlign:    'center',
                      background:   dragOver ? 'rgba(124,58,237,0.08)' : 'linear-gradient(135deg,#F5F3FF,#EDE9FF)',
                      transition:   'all 0.2s',
                      marginBottom: '1.5rem',
                      cursor:       'pointer',
                    }}
                  >
                    <input
                      id="tour-360-input"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      style={{ display: 'none' }}
                      onChange={e => handleFiles(e.target.files)}
                    />
                    {uploading ? (
                      <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:'0.75rem' }}>
                        <div style={{ width:40, height:40, border:'4px solid #DDD6FE', borderTop:'4px solid #7C3AED', borderRadius:'50%', animation:'spin360t 0.9s linear infinite' }} />
                        <div style={{ color:'#7C3AED', fontWeight:700 }}>Uploading 360° photos...</div>
                        <style>{`@keyframes spin360t { to { transform: rotate(360deg); } }`}</style>
                      </div>
                    ) : (
                      <>
                        <div style={{ fontSize:'3rem', marginBottom:'0.75rem' }}>{dragOver ? '📂' : '🌐'}</div>
                        <div style={{ fontWeight:800, color:'#3D2EAC', fontSize:'1rem', marginBottom:'0.4rem' }}>
                          {dragOver ? 'Yahan drop karo!' : '360° Photos Upload Karo'}
                        </div>
                        <div style={{ color:'var(--muted)', fontSize:'0.8rem', marginBottom:'0.5rem' }}>
                          Equirectangular format required · JPG, PNG, WebP · Max 15MB per image
                        </div>
                        <div style={{ display:'inline-block', background:'linear-gradient(135deg,#7C3AED,#A78BFA)', color:'white', padding:'0.5rem 1.5rem', borderRadius:50, fontSize:'0.82rem', fontWeight:700, boxShadow:'0 4px 14px rgba(124,58,237,0.35)' }}>
                          + Choose 360° Photos
                        </div>
                      </>
                    )}
                  </div>
                )}

                {/* Loading state */}
                {loading ? (
                  <div style={{ textAlign:'center', padding:'2rem', color:'var(--muted)' }}>
                    <div style={{ width:32, height:32, border:'3px solid #DDD6FE', borderTop:'3px solid #7C3AED', borderRadius:'50%', animation:'spin360t 0.9s linear infinite', margin:'0 auto 1rem' }} />
                    Loading tour images...
                  </div>
                ) : tourImages.length === 0 ? (
                  <div style={{ textAlign:'center', padding:'2rem', background:'rgba(0,0,0,0.02)', borderRadius:12, border:'1px dashed var(--border)', color:'var(--muted)', fontSize:'0.875rem' }}>
                    🔮 No 360° images yet. Upload karo!
                  </div>
                ) : (
                  <>
                    {/* Label edit save button */}
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'0.875rem' }}>
                      <div style={{ fontSize:'0.82rem', fontWeight:700, color:'var(--deep)' }}>
                        🔮 360° Tour Images ({tourImages.length}/{MAX_IMAGES})
                      </div>
                      <button
                        onClick={handleSaveLabels}
                        disabled={savingLabels}
                        style={{
                          padding:    '6px 16px',
                          borderRadius: 50,
                          background: savingLabels ? 'var(--muted)' : 'linear-gradient(135deg,#7C3AED,#A78BFA)',
                          color:      'white',
                          border:     'none',
                          fontWeight: 700,
                          fontSize:   '0.78rem',
                          cursor:     savingLabels ? 'not-allowed' : 'pointer',
                          boxShadow:  '0 2px 10px rgba(124,58,237,0.35)',
                        }}
                      >
                        {savingLabels ? '⏳ Saving...' : '💾 Save Labels'}
                      </button>
                    </div>

                    {/* 360° Image Cards Grid */}
                    <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:'1.25rem' }}>
                      {tourImages.map((tour, idx) => (
                        <div key={idx} style={{
                          background:   'white',
                          borderRadius: 16,
                          overflow:     'hidden',
                          border:       '1.5px solid #DDD6FE',
                          boxShadow:    '0 4px 16px rgba(124,58,237,0.1)',
                          transition:   'transform 0.2s',
                        }}
                          onMouseEnter={e => e.currentTarget.style.transform='translateY(-2px)'}
                          onMouseLeave={e => e.currentTarget.style.transform='none'}
                        >
                          {/* Pannellum Live Preview */}
                          <PanoPreview imageUrl={tour.url} label={null} />

                          {/* Card Footer */}
                          <div style={{ padding:'0.875rem' }}>
                            {/* Editable label */}
                            <div style={{ marginBottom:'0.75rem' }}>
                              <label style={{ fontSize:'0.68rem', fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.5px', display:'block', marginBottom:4 }}>
                                Room Label
                              </label>
                              <input
                                type="text"
                                value={editLabels[idx] ?? tour.label ?? ''}
                                onChange={e => setEditLabels(prev => ({ ...prev, [idx]: e.target.value }))}
                                placeholder={`Room ${idx + 1}`}
                                style={{
                                  width:        '100%',
                                  padding:      '6px 10px',
                                  borderRadius: 8,
                                  border:       '1.5px solid #DDD6FE',
                                  fontSize:     '0.82rem',
                                  fontWeight:   600,
                                  outline:      'none',
                                  boxSizing:    'border-box',
                                  fontFamily:   'var(--font-body)',
                                  color:        'var(--deep)',
                                }}
                                onFocus={e => e.target.style.border='1.5px solid #7C3AED'}
                                onBlur={e => e.target.style.border='1.5px solid #DDD6FE'}
                              />
                            </div>

                            {/* Actions */}
                            <div style={{ display:'flex', gap:'0.5rem' }}>
                              <button
                                onClick={() => setPreviewIdx(idx)}
                                style={{
                                  flex:       1,
                                  padding:    '7px 0',
                                  borderRadius: 8,
                                  background: 'linear-gradient(135deg,#F5F3FF,#EDE9FE)',
                                  border:     '1.5px solid #DDD6FE',
                                  color:      '#7C3AED',
                                  fontWeight: 700,
                                  fontSize:   '0.78rem',
                                  cursor:     'pointer',
                                }}
                              >
                                🔮 Full Preview
                              </button>
                              <button
                                onClick={() => handleDelete(idx)}
                                disabled={uploading}
                                style={{
                                  padding:    '7px 12px',
                                  borderRadius: 8,
                                  background: '#FEF2F2',
                                  border:     '1.5px solid #FECACA',
                                  color:      '#DC2626',
                                  fontWeight: 700,
                                  fontSize:   '0.78rem',
                                  cursor:     uploading ? 'not-allowed' : 'pointer',
                                }}
                              >
                                🗑️
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <p style={{ color:'var(--muted)', fontSize:'0.72rem', marginTop:'0.875rem' }}>
                      💡 Room labels edit karke "Save Labels" dabao. Labels PgDetail page pe 360° tour thumbnail mein dikhenge.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Full Screen Preview Modal ── */}
      {previewIdx !== null && tourImages[previewIdx] && (
        <FullScreenPreview
          rooms={tourImages}
          initialIdx={previewIdx}
          pgName={selectedPg?.name || ''}
          onClose={() => setPreviewIdx(null)}
        />
      )}
    </div>
  )
}

// ── Full Screen Preview (same as VirtualTour360 viewer) ────────────────────
function FullScreenPreview({ rooms, initialIdx, pgName, onClose }) {
  const [active, setActive] = useState(initialIdx)
  const [loaded, setLoaded] = useState(false)
  const [ready,  setReady]  = useState(false)
  const viewerRef   = useRef(null)
  const instanceRef = useRef(null)

  useEffect(() => { loadPannellum().then(() => setReady(true)) }, [])

  const initViewer = useCallback(() => {
    if (!viewerRef.current || !ready || !rooms[active]) return
    if (instanceRef.current) { try { instanceRef.current.destroy() } catch {} instanceRef.current = null }
    setLoaded(false)
    instanceRef.current = window.pannellum.viewer(viewerRef.current, {
      type:       'equirectangular',
      panorama:   rooms[active].url,
      autoLoad:   true,
      autoRotate: -2,
      compass:    false,
      strings: { loadButtonLabel: '360°', loadingLabel: 'Loading...' },
      onLoad: () => setLoaded(true),
    })
  }, [ready, active, rooms])

  useEffect(() => {
    if (ready) initViewer()
    return () => { if (instanceRef.current) { try { instanceRef.current.destroy() } catch {} instanceRef.current = null } }
  }, [initViewer, ready])

  useEffect(() => {
    const h = (e) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  return (
    <div style={{ position:'fixed', inset:0, zIndex:10000, background:'rgba(8,5,20,0.97)', display:'flex', flexDirection:'column' }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0.875rem 1.25rem', background:'rgba(255,255,255,0.04)', borderBottom:'1px solid rgba(255,255,255,0.08)', flexShrink:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <div style={{ background:'linear-gradient(135deg,#7C3AED,#A78BFA)', borderRadius:10, padding:'4px 12px', fontSize:'0.75rem', fontWeight:800, color:'white', letterSpacing:'1px' }}>
            360°
          </div>
          <div>
            <div style={{ fontWeight:800, color:'white', fontSize:'0.95rem' }}>
              {rooms[active]?.label || `Room ${active + 1}`}
            </div>
            <div style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.72rem', marginTop:1 }}>
              🏠 {pgName} · Drag to look · Scroll to zoom
            </div>
          </div>
        </div>
        <div style={{ display:'flex', gap:'8px', alignItems:'center' }}>
          <span style={{ color:'rgba(255,255,255,0.4)', fontSize:'0.78rem', fontWeight:600 }}>{active+1}/{rooms.length}</span>
          {rooms.length > 1 && (
            <>
              <NavBtn onClick={() => setActive(i => (i-1+rooms.length)%rooms.length)}>‹</NavBtn>
              <NavBtn onClick={() => setActive(i => (i+1)%rooms.length)}>›</NavBtn>
            </>
          )}
          <NavBtn onClick={onClose} style={{ background:'rgba(239,68,68,0.2)', borderColor:'rgba(239,68,68,0.35)', color:'#FCA5A5', fontSize:'1.1rem' }}>×</NavBtn>
        </div>
      </div>

      {/* Viewer */}
      <div style={{ flex:1, position:'relative', overflow:'hidden' }}>
        {!loaded && (
          <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'rgba(8,5,20,0.85)', zIndex:5, gap:'1rem' }}>
            <div style={{ width:48, height:48, border:'4px solid rgba(124,58,237,0.3)', borderTop:'4px solid #A78BFA', borderRadius:'50%', animation:'spin360fs 0.9s linear infinite' }} />
            <div style={{ color:'#A78BFA', fontWeight:700 }}>Loading 360° view...</div>
            <style>{`@keyframes spin360fs { to { transform: rotate(360deg); } }`}</style>
          </div>
        )}
        <div ref={viewerRef} style={{ width:'100%', height:'100%' }} />
      </div>

      {/* Thumbnails */}
      {rooms.length > 1 && (
        <div style={{ display:'flex', gap:'0.5rem', padding:'0.75rem 1rem', background:'rgba(0,0,0,0.6)', overflowX:'auto', flexShrink:0, borderTop:'1px solid rgba(255,255,255,0.07)', scrollbarWidth:'none' }}>
          {rooms.map((r, i) => (
            <button key={i} onClick={() => setActive(i)}
              style={{ flexShrink:0, border:`2px solid ${active===i?'#A78BFA':'rgba(255,255,255,0.1)'}`, borderRadius:10, overflow:'hidden', width:90, height:56, cursor:'pointer', background:'#1a1040', transition:'all 0.2s', transform:active===i?'scale(1.06)':'none', outline:'none', padding:0 }}
            >
              <img src={r.url} alt={r.label} style={{ width:'100%', height:'100%', objectFit:'cover', display:'block', filter:active===i?'none':'brightness(0.55)' }} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function NavBtn({ children, onClick, style = {} }) {
  return (
    <button onClick={onClick} style={{
      background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.12)',
      color:'rgba(255,255,255,0.8)', borderRadius:8, width:32, height:32,
      cursor:'pointer', fontWeight:700, fontSize:'1rem',
      display:'flex', alignItems:'center', justifyContent:'center',
      transition:'background 0.15s', ...style,
    }}>
      {children}
    </button>
  )
}