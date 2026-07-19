import { useState, useEffect } from 'react'
import { api } from '../api'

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

export default function MyMaintenance({ user, navigate }) {
  const [requests, setRequests]     = useState([])
  const [loading, setLoading]       = useState(true)
  const [pgs, setPgs]               = useState([])
  const [showForm, setShowForm]     = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const [formError, setFormError]   = useState('')
  const [formSuccess, setFormSuccess] = useState('')
  const [form, setForm]             = useState({
    pgId: '', title: '', description: '', location: '', priority: 'MEDIUM'
  })

  useEffect(() => {
    if (!user) return
    setLoading(true)
    Promise.all([
      api.get('/maintenance/my/' + user.id),
      api.get('/pg')
    ]).then(([reqs, pgList]) => {
      setRequests(Array.isArray(reqs) ? reqs : [])
      // Sirf woh PGs dikhaao jahan user ki confirmed booking ho
      setPgs(Array.isArray(pgList) ? pgList : [])
    }).catch(() => {
      setRequests([])
    }).finally(() => setLoading(false))
  }, [user])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.pgId)       { setFormError('Please select a PG'); return }
    if (!form.title.trim()) { setFormError('Please enter a title'); return }
    setFormError(''); setFormLoading(true)
    try {
      const newReq = await api.post('/maintenance/raise', {
        userId:      user.id,
        pgId:        parseInt(form.pgId),
        title:       form.title.trim(),
        description: form.description.trim(),
        location:    form.location.trim(),
        priority:    form.priority
      })
      setRequests(prev => [newReq, ...prev])
      setForm({ pgId: '', title: '', description: '', location: '', priority: 'MEDIUM' })
      setShowForm(false)
      setFormSuccess('✅ Request submitted successfully!')
      setTimeout(() => setFormSuccess(''), 4000)
    } catch (err) {
      setFormError(err?.message || 'Submission failed. Please try again.')
    } finally {
      setFormLoading(false)
    }
  }

  if (!user) return null

  const open       = requests.filter(r => r.status === 'OPEN').length
  const inProgress = requests.filter(r => r.status === 'IN_PROGRESS').length
  const fixed      = requests.filter(r => r.status === 'FIXED').length

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '2rem 1rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: 'clamp(1.4rem,4vw,1.85rem)', color: 'var(--deep)', fontWeight: 900, marginBottom: '0.25rem' }}>
            🔧 Maintenance Requests
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
            Koi cheez kharab hai? Request raise karo — admin fix karega
          </p>
        </div>
        <button onClick={() => { setShowForm(s => !s); setFormError('') }}
          style={{ padding: '0.65rem 1.25rem', borderRadius: 50, background: showForm ? 'var(--surface)' : 'linear-gradient(135deg,#3D2EAC,#6255D4)', color: showForm ? 'var(--muted)' : 'white', border: showForm ? '1.5px solid var(--border)' : 'none', fontWeight: 700, cursor: 'pointer', fontSize: '0.875rem' }}>
          {showForm ? '✕ Cancel' : '+ New Request'}
        </button>
      </div>

      {/* Success message */}
      {formSuccess && (
        <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: 12, padding: '0.875rem 1rem', marginBottom: '1.25rem', color: '#059669', fontWeight: 600, fontSize: '0.875rem' }}>
          {formSuccess}
        </div>
      )}

      {/* New request form */}
      {showForm && (
        <div style={{ background: 'white', borderRadius: 20, border: '1px solid var(--border)', padding: '1.5rem', marginBottom: '1.5rem', boxShadow: 'var(--shadow)' }}>
          <h3 style={{ fontSize: '1rem', color: 'var(--deep)', fontWeight: 800, marginBottom: '1.25rem' }}>📝 New Maintenance Request</h3>
          {formError && (
            <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1rem', color: '#DC2626', fontSize: '0.83rem', fontWeight: 600 }}>
              ⚠️ {formError}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              {/* PG Select */}
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--deep)', display: 'block', marginBottom: 5, textTransform: 'uppercase' }}>Select PG *</label>
                <select className="form-select" value={form.pgId} onChange={e => setForm(p => ({ ...p, pgId: e.target.value }))} required style={{ fontSize: '0.875rem' }}>
                  <option value="">-- Select your PG --</option>
                  {pgs.map(pg => <option key={pg.id} value={pg.id}>{pg.name} — {pg.city}</option>)}
                </select>
              </div>
              {/* Priority */}
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--deep)', display: 'block', marginBottom: 5, textTransform: 'uppercase' }}>Priority</label>
                <select className="form-select" value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))} style={{ fontSize: '0.875rem' }}>
                  <option value="LOW">🔵 Low — Koi jaldi nahi</option>
                  <option value="MEDIUM">🟡 Medium — Soon fix karo</option>
                  <option value="HIGH">🔴 High — Urgent hai</option>
                  <option value="URGENT">🚨 Urgent — Abhi chahiye</option>
                </select>
              </div>
            </div>

            {/* Title */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--deep)', display: 'block', marginBottom: 5, textTransform: 'uppercase' }}>Title *</label>
              <input className="form-input" placeholder="e.g. AC kharab hai, Pipe leak, Light nahi aa rahi"
                value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required style={{ fontSize: '0.875rem' }} />
            </div>

            {/* Location */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--deep)', display: 'block', marginBottom: 5, textTransform: 'uppercase' }}>Location / Room No.</label>
              <input className="form-input" placeholder="e.g. Room 101, Bathroom, Kitchen, Common Area"
                value={form.location} onChange={e => setForm(p => ({ ...p, location: e.target.value }))} style={{ fontSize: '0.875rem' }} />
            </div>

            {/* Description */}
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--deep)', display: 'block', marginBottom: 5, textTransform: 'uppercase' }}>Description</label>
              <textarea className="form-input" rows={3} placeholder="Kya problem hai, kab se hai, detail mein batao..."
                value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} style={{ fontSize: '0.875rem', resize: 'vertical' }} />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="submit" disabled={formLoading}
                style={{ flex: 1, padding: '0.7rem', borderRadius: 12, background: formLoading ? 'var(--muted)' : 'linear-gradient(135deg,#3D2EAC,#6255D4)', color: 'white', border: 'none', fontWeight: 800, cursor: formLoading ? 'not-allowed' : 'pointer', fontSize: '0.875rem' }}>
                {formLoading ? '⏳ Submitting...' : '🔧 Submit Request'}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                style={{ padding: '0.7rem 1.25rem', borderRadius: 12, background: 'var(--surface)', color: 'var(--muted)', border: '1.5px solid var(--border)', fontWeight: 700, cursor: 'pointer', fontSize: '0.875rem' }}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stats */}
      {requests.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.875rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Open', val: open,       bg: 'linear-gradient(135deg,#F43F5E,#FB7185)' },
            { label: 'In Progress', val: inProgress, bg: 'linear-gradient(135deg,#F59E0B,#FBBF24)' },
            { label: 'Fixed', val: fixed,     bg: 'linear-gradient(135deg,#10B981,#34D399)' },
          ].map(({ label, val, bg }) => (
            <div key={label} style={{ background: bg, borderRadius: 14, padding: '0.875rem 1rem', color: 'white', textAlign: 'center' }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, lineHeight: 1 }}>{val}</div>
              <div style={{ fontSize: '0.72rem', fontWeight: 600, opacity: 0.9, marginTop: 3, textTransform: 'uppercase' }}>{label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Request list */}
      {loading ? (
        <div className="loading-state"><div className="spinner" /> Loading requests...</div>
      ) : requests.length === 0 ? (
        <div className="empty-state">
          <div className="emoji">🔧</div>
          <h3>Koi maintenance request nahi</h3>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem', marginTop: '0.5rem' }}>
            Koi cheez kharab hai? Upar "+ New Request" se raise karo
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {requests.map(r => {
            const sm = STATUS_META[r.status]   || { label: r.status, bg: '#F3F4F6', color: '#6B7280', border: '#D1D5DB' }
            const pm = PRIORITY_META[r.priority] || { label: r.priority || 'Medium', color: '#F59E0B' }
            return (
              <div key={r.id} style={{ background: 'white', borderRadius: 16, border: '1px solid var(--border)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
                {/* Card header */}
                <div style={{ padding: '1rem 1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', borderBottom: '1px solid var(--border)', background: 'var(--surface)' }}>
                  <div>
                    <div style={{ fontWeight: 800, color: 'var(--deep)', fontSize: '0.95rem', marginBottom: 3 }}>{r.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                      {r.pg?.name && <span>🏠 {r.pg.name}</span>}
                      {r.location && <span> · 📍 {r.location}</span>}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: pm.color }}>{pm.label}</span>
                    <span style={{ padding: '3px 10px', borderRadius: 50, fontSize: '0.72rem', fontWeight: 700, background: sm.bg, color: sm.color, border: `1px solid ${sm.border}` }}>
                      {sm.label}
                    </span>
                  </div>
                </div>

                {/* Card body */}
                <div style={{ padding: '1rem 1.25rem' }}>
                  {r.description && (
                    <p style={{ fontSize: '0.83rem', color: 'var(--text)', lineHeight: 1.5, marginBottom: '0.875rem' }}>{r.description}</p>
                  )}

                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.75rem', color: 'var(--muted)', marginBottom: r.assignedTo || r.adminNote ? '0.875rem' : 0 }}>
                    {r.createdAt && <span>📅 Raised: {new Date(r.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>}
                    {r.resolvedAt && <span>✅ Resolved: {new Date(r.resolvedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>}
                    <span>🆔 #{r.id}</span>
                  </div>

                  {/* Admin updates */}
                  {(r.assignedTo || r.adminNote) && (
                    <div style={{ background: '#EEF2FF', borderRadius: 10, padding: '0.75rem 1rem', borderLeft: '3px solid var(--indigo)' }}>
                      {r.assignedTo && (
                        <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--indigo)', marginBottom: r.adminNote ? 4 : 0 }}>
                          👷 Assigned to: {r.assignedTo}
                        </div>
                      )}
                      {r.adminNote && (
                        <div style={{ fontSize: '0.78rem', color: 'var(--text)', lineHeight: 1.4 }}>
                          <span style={{ fontWeight: 700 }}>Admin Note:</span> {r.adminNote}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}