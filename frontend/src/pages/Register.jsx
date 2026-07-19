import { useState } from 'react'
import { api } from '../api'

export default function Register({ onLogin, navigate }) {
  // ─── Role Selection ───────────────────────────────────────────────────────
  const [selectedRole, setSelectedRole] = useState(null) // null | 'USER' | 'ADMIN'

  // ─── Step 1: Registration form ───────────────────────────────────────────
  const [form, setForm]       = useState({ name: '', email: '', password: '', phone: '', gender: '' })
  const [showPass, setShowPass] = useState(false)

  // ─── Step 2: OTP verification ────────────────────────────────────────────
  const [step, setStep]       = useState(1)   // 1 = form, 2 = OTP input
  const [otp, setOtp]         = useState('')
  const [resendTimer, setResendTimer] = useState(0)

  // ─── Shared state ────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState('')

  // ─── Helper: 60s countdown for Resend OTP ────────────────────────────────
  const startResendTimer = () => {
    setResendTimer(60)
    const id = setInterval(() => {
      setResendTimer(prev => {
        if (prev <= 1) { clearInterval(id); return 0 }
        return prev - 1
      })
    }, 1000)
  }

  // ─── Step 1: Form submit → OTP bhejo ────────────────────────────────────
  const handleSendOtp = async (e) => {
    e.preventDefault()
    setError(''); setSuccess(''); setLoading(true)
    try {
      const payload = {
        ...form,
        role: selectedRole === 'ADMIN' ? 'ROLE_ADMIN' : 'ROLE_USER'
      }
      const msg = await api.post('/auth/register/send-otp', payload)
      setSuccess(typeof msg === 'string' ? msg : 'OTP sent! Please check your email.')
      setStep(2)
      startResendTimer()
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ─── Step 2: OTP verify → login karo ────────────────────────────────────
  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    if (otp.length !== 6) { setError('Please enter the 6-digit OTP.'); return }
    setError(''); setLoading(true)
    try {
      const data = await api.post(
          `/auth/register/verify-otp?email=${encodeURIComponent(form.email)}&otp=${encodeURIComponent(otp)}`
      )
      onLogin(data) // auto-login
    } catch (err) {
      setError(err.message || 'Invalid OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ─── Resend OTP ──────────────────────────────────────────────────────────
  const handleResendOtp = async () => {
    if (resendTimer > 0) return
    setError(''); setSuccess(''); setLoading(true)
    try {
      const payload = {
        ...form,
        role: selectedRole === 'ADMIN' ? 'ROLE_ADMIN' : 'ROLE_USER'
      }
      await api.post('/auth/register/send-otp', payload)
      setSuccess('New OTP sent! Please check your email.')
      startResendTimer()
    } catch (err) {
      setError(err.message || 'Failed to resend OTP.')
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { key: 'name',  label: '👤 Full Name',      type: 'text',  placeholder: 'Hemant Chauhan' },
    { key: 'email', label: '📧 Email Address',  type: 'email', placeholder: 'you@example.com' },
    { key: 'phone', label: '📱 Phone Number',   type: 'tel',   placeholder: '+91 98765 43210' },
  ]

  // ════════════════════════════════════════════════════════════════════════
  // STEP 0 — Role Selection Screen
  // ════════════════════════════════════════════════════════════════════════
  if (!selectedRole) {
    return (
      <div style={{
        minHeight: 'calc(100vh - 68px)', display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: '2rem',
        background: 'linear-gradient(135deg,#F0FFFE 0%,#F0EEFF 50%,#ECFDF5 100%)'
      }}>
        <div style={{ width: '100%', maxWidth: 480 }}>
          <div className="card" style={{ padding: '2.75rem', border: '1px solid var(--border)', boxShadow: 'var(--shadow-xl)' }}>

            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
              <div style={{
                width: 68, height: 68, background: 'var(--grad-teal)', borderRadius: 20,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2rem', margin: '0 auto 1.25rem',
                boxShadow: '0 8px 28px rgba(0,180,166,0.4)'
              }}>🏠</div>
              <h1 style={{
                fontSize: '1.85rem', color: 'var(--ink)', marginBottom: '0.5rem',
                fontFamily: 'var(--font-display)', letterSpacing: '-0.5px'
              }}>Join HABITA</h1>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                First, tell us  who are you?
              </p>
            </div>

            {/* Role Cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>

              {/* User Card */}
              <button
                onClick={() => setSelectedRole('USER')}
                style={{
                  display: 'flex', alignItems: 'center', gap: '1rem',
                  padding: '1.25rem 1.5rem', borderRadius: 14,
                  border: '2px solid var(--border)', background: '#F0FFFE',
                  cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
                  boxShadow: '0 2px 8px rgba(0,180,166,0.08)'
                }}
                onMouseEnter={e => { e.currentTarget.style.border = '2px solid var(--teal)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,180,166,0.2)' }}
                onMouseLeave={e => { e.currentTarget.style.border = '2px solid var(--border)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,180,166,0.08)' }}
              >
                <div style={{
                  width: 52, height: 52, background: 'var(--grad-teal)', borderRadius: 14,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.5rem', flexShrink: 0
                }}>🙋</div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--ink)', fontFamily: 'var(--font-display)' }}>
                    I am a user.
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--muted)', marginTop: 3 }}>
                    I want to search for PGs, book them, or view reviews.
                  </div>
                </div>
                <span style={{ marginLeft: 'auto', fontSize: '1.2rem', color: 'var(--teal)' }}>→</span>
              </button>

              {/* Admin Card */}
              <button
                onClick={() => setSelectedRole('ADMIN')}
                style={{
                  display: 'flex', alignItems: 'center', gap: '1rem',
                  padding: '1.25rem 1.5rem', borderRadius: 14,
                  border: '2px solid var(--border)', background: '#F5F3FF',
                  cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
                  boxShadow: '0 2px 8px rgba(99,102,241,0.08)'
                }}
                onMouseEnter={e => { e.currentTarget.style.border = '2px solid var(--indigo)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(99,102,241,0.2)' }}
                onMouseLeave={e => { e.currentTarget.style.border = '2px solid var(--border)'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(99,102,241,0.08)' }}
              >
                <div style={{
                  width: 52, height: 52, background: 'var(--grad-indigo)', borderRadius: 14,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.5rem', flexShrink: 0
                }}>🏢</div>
                <div>
                  <div
                      style={{
                        fontWeight: 600,
                        fontSize: '1.15rem',
                        color: '#1a1a1a',
                        fontFamily: 'Poppins, sans-serif',
                        letterSpacing: '0.3px'
                      }}
                  >
                    PG List Here
                  </div>

                  <div
                      style={{
                        fontSize: '0.9rem',
                        color: '#6b7280',
                        marginTop: 4,
                        fontFamily: 'Poppins, sans-serif',
                        lineHeight: 1.4
                      }}
                  >
                    I own a PG and want to list it and manage it.
                  </div>
                </div>
                <span style={{ marginLeft: 'auto', fontSize: '1.2rem', color: 'var(--indigo)' }}>→</span>
              </button>
            </div>

            {/* Footer link */}
            <div style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--muted)' }}>
              Already have an account?{' '}
              <button
                onClick={() => navigate('login')}
                style={{
                  background: 'none', border: 'none', color: 'var(--indigo)',
                  fontWeight: 800, cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '0.875rem'
                }}
              >
                Sign in here
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ════════════════════════════════════════════════════════════════════════
  // STEP 1 & 2 — Registration Form + OTP
  // ════════════════════════════════════════════════════════════════════════
  const isAdmin = selectedRole === 'ADMIN'
  const accentColor = isAdmin ? 'var(--indigo)' : 'var(--teal)'
  const gradColor = isAdmin ? 'var(--grad-indigo)' : 'var(--grad-teal)'
  const shadowColor = isAdmin ? 'rgba(99,102,241,0.4)' : 'rgba(0,180,166,0.4)'

  return (
      <div style={{
        minHeight: 'calc(100vh - 68px)', display: 'flex', alignItems: 'center',
        justifyContent: 'center', padding: '2rem',
        background: isAdmin
          ? 'linear-gradient(135deg,#F0EEFF 0%,#EEF2FF 50%,#F5F3FF 100%)'
          : 'linear-gradient(135deg,#F0FFFE 0%,#F0EEFF 50%,#ECFDF5 100%)'
      }}>
        <div style={{ width: '100%', maxWidth: 440 }}>
          <div className="card" style={{ padding: '2.75rem', border: '1px solid var(--border)', boxShadow: 'var(--shadow-xl)' }}>

            {/* ── Header ── */}
            <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
              <div style={{
                width: 68, height: 68, background: gradColor, borderRadius: 20,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2rem', margin: '0 auto 1.25rem',
                boxShadow: `0 8px 28px ${shadowColor}`
              }}>
                {step === 1 ? (isAdmin ? '🏢' : '🏠') : '📧'}
              </div>
              <h1 style={{
                fontSize: '1.85rem', color: 'var(--ink)', marginBottom: '0.5rem',
                fontFamily: 'var(--font-display)', letterSpacing: '-0.5px'
              }}>
                {step === 1
                  ? (isAdmin ? 'Admin Registration' : 'Create Account')
                  : 'Verify Your Email'}
              </h1>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                {step === 1
                  ? isAdmin
                    ? 'Register as a PG Admin — manage your property'
                    : "Join HABITA today — it's free!"
                  : `OTP bheja gaya: ${form.email}`}
              </p>

              {/* Role badge */}
              {step === 1 && (
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  background: isAdmin ? '#EEF2FF' : '#F0FDFA',
                  border: `1px solid ${isAdmin ? '#C7D2FE' : '#99F6E4'}`,
                  borderRadius: 50, padding: '4px 12px', marginTop: 8, fontSize: '0.78rem',
                  fontWeight: 700, color: accentColor
                }}>
                  {isAdmin ? '🏢 Admin Account' : '🙋 User Account'}
                  <button
                    onClick={() => { setSelectedRole(null); setStep(1); setError(''); setSuccess('') }}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)', fontSize: '0.78rem', padding: '0 2px' }}
                    title="Change role"
                  >✏️</button>
                </div>
              )}

              {/* Step indicator */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 12 }}>
                {[1, 2].map(s => (
                    <div key={s} style={{
                      width: s === step ? 24 : 8, height: 8, borderRadius: 4,
                      background: s === step ? accentColor : (s < step ? accentColor : 'var(--border)'),
                      transition: 'all 0.3s', opacity: s === step ? 1 : 0.4
                    }} />
                ))}
              </div>
            </div>

            {/* ── Alerts ── */}
            {error   && <div className="alert alert-error"   style={{ marginBottom: '1rem' }}>{error}</div>}
            {success && <div className="alert alert-success" style={{ marginBottom: '1rem' }}>{success}</div>}

            {/* ══════════════════════════════════════════════════ */}
            {/* STEP 1 — Registration Form                        */}
            {/* ══════════════════════════════════════════════════ */}
            {step === 1 && (
                <form onSubmit={handleSendOtp}>
                  {fields.map(({ key, label, type, placeholder }) => (
                      <div className="form-group" key={key}>
                        <label className="form-label">{label}</label>
                        <input
                            type={type} className="form-input" placeholder={placeholder}
                            value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}
                            required={key !== 'phone'}
                        />
                      </div>
                  ))}

                  {/* Password */}
                  <div className="form-group" style={{ position: 'relative' }}>
                    <label className="form-label">🔑 Password</label>
                    <div style={{ position: 'relative' }}>
                      <input
                          type={showPass ? 'text' : 'password'} className="form-input"
                          placeholder="Min. 6 characters" value={form.password}
                          onChange={e => setForm({ ...form, password: e.target.value })}
                          required minLength={6} style={{ paddingRight: '3rem' }}
                      />
                      <button type="button" onClick={() => setShowPass(v => !v)} style={{
                        position: 'absolute', right: '0.875rem', top: '50%',
                        transform: 'translateY(-50%)', background: 'none', border: 'none',
                        cursor: 'pointer', fontSize: '1rem', color: 'var(--muted)'
                      }}>
                        {showPass ? '🙈' : '👁️'}
                      </button>
                    </div>
                  </div>

                  {/* Gender — only for users (admin optional) */}
                  <div className="form-group">
                    <label className="form-label">⚧ Gender {isAdmin ? '' : '*'}</label>
                    <select
                        className="form-select" value={form.gender}
                        onChange={e => setForm({ ...form, gender: e.target.value })}
                        required={!isAdmin}
                    >
                      <option value="">-- Select Gender --</option>
                      <option value="MALE">Male (♂️)</option>
                      <option value="FEMALE">Female (♀️)</option>
                      <option value="OTHER">Other</option>
                    </select>
                    {!isAdmin && (
                      <p style={{ fontSize: '0.72rem', color: 'var(--muted)', marginTop: 4 }}>
                        ℹ️ Girls-only ya Boys-only PG book karne ke liye gender zaroori hai
                      </p>
                    )}
                  </div>

                  {/* Admin info note */}
                  {isAdmin && (
                    <div style={{
                      background: '#EEF2FF', border: '1px solid #C7D2FE',
                      borderRadius: 10, padding: '0.75rem 1rem', marginBottom: '1rem',
                      fontSize: '0.82rem', color: '#4F46E5', lineHeight: 1.5
                    }}>
                      ℹ️ With an admin account, you can list your PG, manage bookings, and gain access to the dashboard
                    </div>
                  )}

                  <button
                      type="submit" className="btn" disabled={loading}
                      style={{
                        width: '100%', justifyContent: 'center', padding: '0.9rem',
                        fontSize: '1rem', background: gradColor, color: 'white',
                        boxShadow: `0 4px 14px ${shadowColor}`, marginTop: '0.5rem'
                      }}
                  >
                    {loading
                        ? <><span className="spinner" style={{ width: 18, height: 18, borderTopColor: 'white', borderColor: 'rgba(255,255,255,0.3)' }} /> Sending OTP...</>
                        : 'Send OTP →'}
                  </button>
                </form>
            )}

            {/* ══════════════════════════════════════════════════ */}
            {/* STEP 2 — OTP Verification                         */}
            {/* ══════════════════════════════════════════════════ */}
            {step === 2 && (
                <form onSubmit={handleVerifyOtp}>
                  <div className="form-group">
                    <label className="form-label" style={{ textAlign: 'center', display: 'block', marginBottom: 8 }}>
                      📩 Please enter the 6-digit verification code sent to your email address
                    </label>
                    <input
                        type="text" className="form-input"
                        placeholder="e.g. 847392"
                        maxLength={6} inputMode="numeric" pattern="[0-9]{6}"
                        value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                        required
                        style={{
                          textAlign: 'center', fontSize: '2rem', letterSpacing: '0.5rem',
                          fontWeight: 800, padding: '0.75rem'
                        }}
                        autoFocus
                    />
                  </div>

                  {/* Timer + Resend */}
                  <div style={{ textAlign: 'center', marginBottom: '1rem', fontSize: '0.85rem', color: 'var(--muted)' }}>
                    {resendTimer > 0
                        ? <>⏳ Resend OTP in {resendTimer}s</>
                        : (
                            <button
                                type="button" onClick={handleResendOtp} disabled={loading}
                                style={{
                                  background: 'none', border: 'none', color: accentColor,
                                  cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem'
                                }}
                            >
                              🔄 Resend OTP
                            </button>
                        )
                    }
                  </div>

                  <button
                      type="submit" className="btn" disabled={loading || otp.length !== 6}
                      style={{
                        width: '100%', justifyContent: 'center', padding: '0.9rem',
                        fontSize: '1rem', background: gradColor, color: 'white',
                        boxShadow: `0 4px 14px ${shadowColor}`
                      }}
                  >
                    {loading
                        ? <><span className="spinner" style={{ width: 18, height: 18, borderTopColor: 'white', borderColor: 'rgba(255,255,255,0.3)' }} /> Verifying...</>
                        : '✅ Verify & Complete Registration'}
                  </button>

                  {/* Back button */}
                  <button
                      type="button" onClick={() => { setStep(1); setOtp(''); setError(''); setSuccess('') }}
                      style={{
                        width: '100%', marginTop: '0.75rem', background: 'none',
                        border: '1px solid var(--border)', borderRadius: 8, padding: '0.7rem',
                        cursor: 'pointer', color: 'var(--muted)', fontSize: '0.9rem'
                      }}
                  >
                    ← Back to Registration Form
                  </button>
                </form>
            )}

            {/* ── Footer link ── */}
            <div style={{ textAlign: 'center', marginTop: '1.75rem', fontSize: '0.875rem', color: 'var(--muted)' }}>
              Already have an account?{' '}
              <button
                  onClick={() => navigate('login')}
                  style={{
                    background: 'none', border: 'none', color: 'var(--indigo)',
                    fontWeight: 800, cursor: 'pointer', fontFamily: 'var(--font-body)', fontSize: '0.875rem'
                  }}
              >
                Sign in here
              </button>
            </div>
          </div>
        </div>
      </div>
  )
}