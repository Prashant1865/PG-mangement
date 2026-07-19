import { useState } from 'react'
import { api } from '../api'

export default function Login({ onLogin, navigate }) {
  const [form, setForm]     = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState('')
  const [showPass, setShowPass] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setLoading(true)
    try { const data = await api.post('/auth/login', form); onLogin(data) }
    catch { setError('Invalid email or password. Please try again.') }
    finally { setLoading(false) }
  }

  return (
    <div style={{ minHeight:'calc(100vh - 68px)',display:'flex',alignItems:'center',justifyContent:'center',padding:'2rem',background:'linear-gradient(135deg,#F0EEFF 0%,#F7F6FC 50%,#FFF3EE 100%)' }}>
      <div style={{ width:'100%',maxWidth:420 }}>

        {/* Card */}
        <div className="card" style={{ padding:'2.75rem',border:'1px solid var(--border)',boxShadow:'var(--shadow-xl)' }}>
          {/* Header */}
          <div style={{ textAlign:'center',marginBottom:'2.25rem' }}>
            <div style={{ width:68,height:68,background:'var(--grad-indigo)',borderRadius:20,display:'flex',alignItems:'center',justifyContent:'center',fontSize:'2rem',margin:'0 auto 1.25rem',boxShadow:'0 8px 28px rgba(61,46,172,0.4)' }}>🔐</div>
            <h1 style={{ fontSize:'1.75rem',color:'var(--ink)',marginBottom:'0.4rem',fontFamily:'var(--font-display)',letterSpacing:'-0.5px' }}>Welcome Back!</h1>
            <p style={{ color:'var(--muted)',fontSize:'0.9rem' }}>Sign in to your account</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">📧 Email Address</label>
              <input type="email" className="form-input" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group" style={{ position:'relative' }}>
              <label className="form-label">🔑 Password</label>
              <div style={{ position:'relative' }}>
                <input type={showPass ? 'text' : 'password'} className="form-input" placeholder="Your password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required style={{ paddingRight:'3rem' }} />
                <button type="button" onClick={() => setShowPass(v => !v)} style={{ position:'absolute',right:'0.875rem',top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',fontSize:'1rem',color:'var(--muted)' }}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width:'100%',justifyContent:'center',padding:'0.9rem',fontSize:'1rem',marginTop:'0.5rem' }} disabled={loading}>
              {loading ? <><span className="spinner" style={{ width:18,height:18,borderTopColor:'white',borderColor:'rgba(255,255,255,0.3)' }} /> Signing in...</> : 'Sign In →'}
            </button>
          </form>

          <div style={{ textAlign:'center',marginTop:'1.75rem',color:'var(--muted)',fontSize:'0.875rem' }}>
            Don't have an account?{' '}
            <button onClick={() => navigate('register')} style={{ background:'none',border:'none',color:'var(--indigo)',fontWeight:800,cursor:'pointer',fontFamily:'var(--font-body)',fontSize:'0.875rem' }}>Register here</button>
            <span style={{ margin:'0 8px',color:'var(--border)' }}>|</span>
            <button onClick={() => navigate('forgot-password')} style={{ background:'none',border:'none',color:'var(--muted)',fontWeight:600,cursor:'pointer',fontFamily:'var(--font-body)',fontSize:'0.82rem' }}>Forgot Password?</button>
          </div>
        </div>

        {/* Demo box */}
        <div style={{ marginTop:'1.25rem',background:'white',border:'1.5px solid #C4BFF5',borderRadius:14,padding:'1rem 1.25rem' }}>
          <p style={{ fontSize:'0.8rem',fontWeight:800,color:'var(--indigo)',marginBottom:'0.5rem' }}>🔑 Demo Credentials</p>
          <p style={{ fontSize:'0.8rem',color:'var(--muted)' }}>User: user@pg.com / password</p>
          <p style={{ fontSize:'0.8rem',color:'var(--muted)' }}>Admin: admin@pg.com / password</p>
        </div>
      </div>
    </div>
  )
}
