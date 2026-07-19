// ════════════════════════════════════════════════════════════════════════════
// VirtualTour360.jsx  — Pannellum.js powered 360° room viewer
//
// Usage in PgDetail.jsx:
//   import VirtualTour360 from './VirtualTour360'
//   <VirtualTour360 tourImages={pg.tourImages || []} pgName={pg.name} />
//
// tourImages format expected from backend:
//   [
//     { label: "Living Room", url: "base64string_or_https_url" },
//     { label: "Bedroom",     url: "..." },
//   ]
// ════════════════════════════════════════════════════════════════════════════

import { useState, useEffect, useRef, useCallback } from 'react'

// ── Pannellum CDN loader (loads once globally) ──────────────────────────────
function loadPannellum() {
  return new Promise((resolve) => {
    if (window.pannellum) { resolve(); return }

    // CSS
    if (!document.querySelector('#pannellum-css')) {
      const link = document.createElement('link')
      link.id   = 'pannellum-css'
      link.rel  = 'stylesheet'
      link.href = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.css'
      document.head.appendChild(link)
    }

    // JS
    if (!document.querySelector('#pannellum-js')) {
      const script  = document.createElement('script')
      script.id     = 'pannellum-js'
      script.src    = 'https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js'
      script.onload = resolve
      document.head.appendChild(script)
    } else {
      // Already loading — wait for it
      const check = setInterval(() => {
        if (window.pannellum) { clearInterval(check); resolve() }
      }, 50)
    }
  })
}

// ── Main Viewer Component ───────────────────────────────────────────────────
export default function VirtualTour360({ tourImages = [], pgName = '' }) {
  const [active, setActive]         = useState(0)
  const [open, setOpen]             = useState(false)
  const [loaded, setLoaded]         = useState(false)
  const [pannellumReady, setPannellumReady] = useState(false)
  const viewerRef = useRef(null)
  const instanceRef = useRef(null)

  const rooms = tourImages.length > 0 ? tourImages : []

  // Load Pannellum when modal opens
  useEffect(() => {
    if (!open) return
    loadPannellum().then(() => setPannellumReady(true))
  }, [open])

  // Init / destroy viewer
  const initViewer = useCallback(() => {
    if (!viewerRef.current || !pannellumReady || !rooms[active]) return

    // Destroy old instance
    if (instanceRef.current) {
      try { instanceRef.current.destroy() } catch {}
      instanceRef.current = null
    }
    setLoaded(false)

    const img = rooms[active]
    instanceRef.current = window.pannellum.viewer(viewerRef.current, {
      type:           'equirectangular',
      panorama:       img.url,
      autoLoad:       true,
      autoRotate:     -2,
      compass:        false,
      showZoomCtrl:   true,
      showFullscreenCtrl: true,
      friction:       0.15,
      strings: { loadButtonLabel: '360° View', loadingLabel: 'Loading...' },
      onLoad: () => setLoaded(true),
    })
  }, [pannellumReady, active, rooms])

  useEffect(() => {
    if (open && pannellumReady) initViewer()
    return () => {
      if (instanceRef.current) {
        try { instanceRef.current.destroy() } catch {}
        instanceRef.current = null
      }
    }
  }, [initViewer, open])

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  if (rooms.length === 0) return null

  return (
    <>
      {/* ── Trigger Button ── */}
      <button
        onClick={() => setOpen(true)}
        style={{
          display:        'inline-flex',
          alignItems:     'center',
          gap:            '8px',
          background:     'linear-gradient(135deg,#7C3AED,#A78BFA)',
          color:          'white',
          border:         'none',
          borderRadius:   50,
          padding:        '10px 20px',
          fontSize:       '0.875rem',
          fontWeight:     700,
          cursor:         'pointer',
          boxShadow:      '0 4px 16px rgba(124,58,237,0.4)',
          transition:     'all 0.2s',
          letterSpacing:  '0.3px',
        }}
        onMouseEnter={e => { e.currentTarget.style.transform='scale(1.05)'; e.currentTarget.style.boxShadow='0 6px 24px rgba(124,58,237,0.55)' }}
        onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='0 4px 16px rgba(124,58,237,0.4)' }}
      >
        <span style={{ fontSize: '1.1rem' }}>🔮</span>
        Virtual Room Tour
        <span style={{
          background:     'rgba(255,255,255,0.2)',
          borderRadius:   20,
          padding:        '2px 8px',
          fontSize:       '0.72rem',
          fontWeight:     800,
          letterSpacing:  '0.5px',
        }}>
          360°
        </span>
      </button>

      {/* ── Modal Viewer ── */}
      {open && (
        <div
          style={{
            position:   'fixed',
            inset:      0,
            zIndex:     9999,
            background: 'rgba(8,5,20,0.96)',
            display:    'flex',
            flexDirection: 'column',
          }}
          onClick={e => { if (e.target === e.currentTarget) setOpen(false) }}
        >
          {/* Header */}
          <div style={{
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'space-between',
            padding:        '0.875rem 1.25rem',
            background:     'rgba(255,255,255,0.04)',
            borderBottom:   '1px solid rgba(255,255,255,0.08)',
            flexShrink:     0,
            zIndex:         10,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {/* 360° badge */}
              <div style={{
                background:   'linear-gradient(135deg,#7C3AED,#A78BFA)',
                borderRadius: 10,
                padding:      '4px 12px',
                fontSize:     '0.75rem',
                fontWeight:   800,
                color:        'white',
                letterSpacing:'1px',
              }}>
                360°
              </div>
              <div>
                <div style={{ fontWeight: 800, color: 'white', fontSize: '0.95rem' }}>
                  {rooms[active]?.label || `Room ${active + 1}`}
                </div>
                <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.72rem', marginTop: 1 }}>
                  🏠 {pgName} &nbsp;·&nbsp; Drag to look around · Scroll to zoom
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {/* Room counter */}
              <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.78rem', fontWeight: 600 }}>
                {active + 1} / {rooms.length}
              </span>
              {/* Prev / Next */}
              {rooms.length > 1 && (
                <>
                  <button
                    onClick={() => setActive(i => (i - 1 + rooms.length) % rooms.length)}
                    style={navBtnStyle}
                    title="Previous Room"
                  >‹</button>
                  <button
                    onClick={() => setActive(i => (i + 1) % rooms.length)}
                    style={navBtnStyle}
                    title="Next Room"
                  >›</button>
                </>
              )}
              {/* Close */}
              <button
                onClick={() => setOpen(false)}
                style={{
                  ...navBtnStyle,
                  background: 'rgba(239,68,68,0.2)',
                  border:     '1px solid rgba(239,68,68,0.35)',
                  color:      '#FCA5A5',
                  fontSize:   '1.1rem',
                }}
              >×</button>
            </div>
          </div>

          {/* Panorama Viewer */}
          <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
            {/* Loading overlay */}
            {!loaded && (
              <div style={{
                position:    'absolute',
                inset:       0,
                display:     'flex',
                flexDirection:'column',
                alignItems:  'center',
                justifyContent:'center',
                zIndex:      5,
                background:  'rgba(8,5,20,0.85)',
                gap:         '1rem',
              }}>
                <div style={{
                  width:        48,
                  height:       48,
                  border:       '4px solid rgba(124,58,237,0.3)',
                  borderTop:    '4px solid #A78BFA',
                  borderRadius: '50%',
                  animation:    'spin360 0.9s linear infinite',
                }} />
                <div style={{ color: '#A78BFA', fontWeight: 700, fontSize: '0.9rem' }}>
                  Loading 360° view...
                </div>
                <style>{`@keyframes spin360 { to { transform: rotate(360deg); } }`}</style>
              </div>
            )}

            {/* The actual Pannellum container */}
            <div
              ref={viewerRef}
              style={{ width: '100%', height: '100%' }}
            />

            {/* Hint overlay — fades out after 3s */}
            {loaded && <DragHint />}
          </div>

          {/* Room Thumbnails (bottom strip) */}
          {rooms.length > 1 && (
            <div style={{
              display:        'flex',
              gap:            '0.5rem',
              padding:        '0.75rem 1rem',
              background:     'rgba(0,0,0,0.6)',
              overflowX:      'auto',
              flexShrink:     0,
              borderTop:      '1px solid rgba(255,255,255,0.07)',
              scrollbarWidth: 'none',
            }}>
              {rooms.map((room, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  style={{
                    flexShrink:     0,
                    border:         active === i ? '2px solid #A78BFA' : '2px solid rgba(255,255,255,0.1)',
                    borderRadius:   10,
                    overflow:       'hidden',
                    width:          90,
                    height:         56,
                    cursor:         'pointer',
                    position:       'relative',
                    background:     '#1a1040',
                    transition:     'border-color 0.2s, transform 0.2s',
                    transform:      active === i ? 'scale(1.06)' : 'none',
                    outline:        'none',
                    padding:        0,
                  }}
                >
                  {/* Thumbnail preview image */}
                  <img
                    src={room.url}
                    alt={room.label}
                    style={{
                      width:     '100%',
                      height:    '100%',
                      objectFit: 'cover',
                      display:   'block',
                      filter:    active === i ? 'none' : 'brightness(0.55)',
                      transition:'filter 0.2s',
                    }}
                  />
                  {/* Room label */}
                  <div style={{
                    position:     'absolute',
                    bottom:       0,
                    left:         0,
                    right:        0,
                    background:   'linear-gradient(transparent,rgba(0,0,0,0.75))',
                    padding:      '2px 4px 4px',
                    fontSize:     '0.58rem',
                    fontWeight:   700,
                    color:        active === i ? '#D8B4FE' : 'rgba(255,255,255,0.7)',
                    textAlign:    'center',
                    whiteSpace:   'nowrap',
                    overflow:     'hidden',
                    textOverflow: 'ellipsis',
                  }}>
                    {room.label || `Room ${i + 1}`}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}

// ── Drag hint badge (fades after 3s) ───────────────────────────────────────
function DragHint() {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setVisible(false), 3000)
    return () => clearTimeout(t)
  }, [])
  if (!visible) return null
  return (
    <div style={{
      position:         'absolute',
      bottom:           16,
      left:             '50%',
      transform:        'translateX(-50%)',
      background:       'rgba(0,0,0,0.65)',
      color:            'rgba(255,255,255,0.8)',
      borderRadius:     50,
      padding:          '6px 16px',
      fontSize:         '0.78rem',
      fontWeight:       600,
      backdropFilter:   'blur(8px)',
      pointerEvents:    'none',
      display:          'flex',
      alignItems:       'center',
      gap:              '6px',
      animation:        'fadeInUp 0.4s ease, fadeOutDown 0.5s ease 2.5s forwards',
      zIndex:           20,
    }}>
      <span>🖱️</span> Drag to look around &nbsp;·&nbsp; <span>🔍</span> Scroll to zoom
      <style>{`
        @keyframes fadeInUp    { from { opacity:0; transform:translateX(-50%) translateY(10px); } to   { opacity:1; transform:translateX(-50%) translateY(0); } }
        @keyframes fadeOutDown { from { opacity:1; } to { opacity:0; } }
      `}</style>
    </div>
  )
}

// ── Shared styles ──────────────────────────────────────────────────────────
const navBtnStyle = {
  background:   'rgba(255,255,255,0.08)',
  border:       '1px solid rgba(255,255,255,0.12)',
  color:        'rgba(255,255,255,0.8)',
  borderRadius: 8,
  width:        32,
  height:       32,
  cursor:       'pointer',
  fontWeight:   700,
  fontSize:     '1rem',
  display:      'flex',
  alignItems:   'center',
  justifyContent:'center',
  transition:   'background 0.15s',
}