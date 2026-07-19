import { useEffect, useState } from 'react'
import { api } from '../api'

const FEATURES = [
  { icon: '🔍', title: 'Smart Search',   desc: 'Filter by city, budget & amenities find exactly what fits you.',  color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE', highlight: false },
  { icon: '🛡️', title: 'Verified PGs',   desc: '100% verified listings with on-site checks  zero fake PGs.',        color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE', highlight: false   },
  { icon: '⚡', title: 'Instant Book',   desc: 'Book rooms instantly with zero waiting  confirmed in minutes.',      color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE', highlight: false  },
  { icon: '💬', title: 'Real Reviews',   desc: 'Genuine ratings from verified tenants no fake stars.',              color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE', highlight: false  },
  { icon: '🔒', title: 'Safe Payments',  desc: 'End-to-end encrypted transactions  your money is always secure.',   color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE', highlight: false  },
  { icon: '📞', title: '24/7 Support',   desc: '24/7 chat & call support  get help in under 2 min, anytime.',      color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE', highlight: false  },
]

const GRAD_LIST = ['var(--grad-indigo)', 'var(--grad-teal)', 'var(--grad-saffron)']

export default function Home({ navigate, user }) {
  const [pgs, setPgs]         = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats]     = useState(null)

  useEffect(() => {
    api.get('/pg').then(d => setPgs(Array.isArray(d) ? d : [])).catch(() => setPgs([])).finally(() => setLoading(false))
    api.get('/admin/dashboard/stats').then(setStats).catch(() => setStats(null))
  }, [])

  const isAdmin = user?.role === 'ROLE_ADMIN' || user?.role === 'ROLE_SUPER_ADMIN'

  return (
      <div>
        {/* ── HERO ── */}
                <section style={{
                  background: `
            linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.6)),
            url("https://images.unsplash.com/photo-1560448204-e02f11c3d0e2")
          `,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  padding: 'clamp(4rem,10vw,8rem) clamp(1rem,5vw,2rem)',
                  textAlign: 'center',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <div style={{ position:'absolute',top:'-80px',left:'-80px',width:400,height:400,background:'rgba(61,46,172,0.35)',borderRadius:'50%',filter:'blur(100px)',pointerEvents:'none' }} />
                  <div style={{ position:'absolute',bottom:'-60px',right:'-60px',width:350,height:350,background:'rgba(255,107,43,0.25)',borderRadius:'50%',filter:'blur(80px)',pointerEvents:'none' }} />
                  <div style={{ position:'absolute',top:'30%',left:'55%',width:300,height:300,background:'rgba(0,180,166,0.15)',borderRadius:'50%',filter:'blur(80px)',pointerEvents:'none' }} />
                  <div style={{ position:'absolute',inset:0,backgroundImage:'radial-gradient(rgba(255,255,255,0.07) 1px,transparent 1px)',backgroundSize:'28px 28px',pointerEvents:'none' }} />

                  <div style={{ position:'relative', maxWidth:760, margin:'0 auto' }}>
                    <div style={{ display:'inline-flex',alignItems:'center',gap:8,background:'rgba(255,255,255,0.08)',borderRadius:50,padding:'0.4rem 1.25rem',marginBottom:'1.75rem',border:'1px solid rgba(255,255,255,0.15)',backdropFilter:'blur(10px)' }}>
                      <span style={{ fontSize:'1rem' }}>🏡</span>
                      <span style={{ color:'rgba(255,255,255,0.85)',fontSize:'0.82rem',fontWeight:700,letterSpacing:'0.5px' }}>India's Trusted PG Platform</span>
                    </div>
                    <h1 style={{
                      fontFamily: "'Plus Jakarta Sans', sans-serif",
                      fontSize: 'clamp(2.5rem, 8vw, 4.5rem)',
                      color: 'white', lineHeight: 1.05, marginBottom: '1.5rem',
                      fontWeight: 800, letterSpacing: '-2px'
                    }}>
                      Find Your Perfect<br />
                      <span style={{ background:'linear-gradient(135deg, #FF6B2B, #A78BFA, #26D4C4)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text' }}>Paying Guest</span> Room
                    </h1>

                    <p style={{ fontFamily:"'Inter', sans-serif", color:'rgba(255,255,255,0.7)', fontSize:'clamp(1rem, 2.2vw, 1.2rem)', marginBottom:'2.75rem', lineHeight:1.6, maxWidth:600, margin:'0 auto 2.75rem', fontWeight:400 }}>
                      Comfortable, affordable PG accommodations across India.<br />
                      <span style={{ background:'linear-gradient(to right, #FF8C42, #AA99FF, #40E0D0)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', fontWeight:600 }}>
                      Your home away from home.
                    </span>
                    </p>

                    <div style={{ display:'flex',gap:'1rem',justifyContent:'center',flexWrap:'wrap' }}>
                      {isAdmin
                          ? <button className="btn btn-primary" style={{ fontSize:'1rem',padding:'0.9rem 2.5rem' }} onClick={() => navigate('admin')}>🛡️ Go to Dashboard</button>
                          : <button className="btn btn-primary" style={{ fontSize:'1rem',padding:'0.9rem 2.5rem' }} onClick={() => navigate('pg-list')}> Browse PGs</button>
                      }
                      {!user && (
                          <button onClick={() => navigate('register')} style={{ fontSize:'1rem',padding:'0.9rem 2rem',background:'rgba(255,255,255,0.10)',border:'1.5px solid rgba(255,255,255,0.25)',color:'white',borderRadius:50,cursor:'pointer',fontFamily:'var(--font-body)',fontWeight:700,backdropFilter:'blur(8px)',transition:'var(--transition)' }}>
                            Get Started Free
                          </button>
                      )}
                    </div>
                  </div>
                </section>
        {/* ── STATS BAR ── */}
        <section style={{ background:'white', borderBottom:'1px solid var(--border)', padding:'2rem clamp(1rem,5vw,2rem)' }}>
          <div style={{ maxWidth:960, margin:'0 auto' }}>
            <p style={{ textAlign:'center', color:'var(--muted)', fontSize:'0.75rem', fontWeight:700, letterSpacing:'1.5px', textTransform:'uppercase', marginBottom:'1.25rem' }}>📊 Platform Performance · This Week</p>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'1rem', textAlign:'center' }}>
              {[
                { val: stats?.totalPg      ?? '—', label:'PG Listings',    color:'#EA580C', bg:'linear-gradient(135deg,#FFF7ED,#FFEDD5)', border:'#FED7AA', trend:'+12%', trendUp:true,  icon:'🏠', key:'listings' },
                { val: stats?.totalUsers   ?? '—', label:'Happy Tenants',  color:'#7C3AED', bg:'linear-gradient(135deg,#F5F3FF,#EDE9FE)', border:'#DDD6FE', trend:'+8%',  trendUp:true,  icon:'👥', key:'tenants' },
                { val: stats?.totalBookings?? '—', label:'Total Bookings', color:'#16A34A', bg:'linear-gradient(135deg,#F0FDF4,#DCFCE7)', border:'#86EFAC', trend:'-5%',  trendUp:false, icon:'📋', key:'bookings', featured:true },
              ].map(({ val, label, color, bg, border, trend, trendUp, icon, key, featured }) => (
                  <div key={key} style={{ padding: featured ? '1.75rem 1rem' : '1.25rem 0.75rem', borderRadius:18, background:bg, border:`${featured ? '2px' : '1px'} solid ${border}`, boxShadow: featured ? `0 8px 24px ${color}25` : 'none', transform: featured ? 'scale(1.04)' : 'scale(1)', position:'relative', transition:'var(--transition)' }}>
                    {featured && <div style={{ position:'absolute', top:-10, left:'50%', transform:'translateX(-50%)', background:color, color:'white', borderRadius:50, padding:'2px 12px', fontSize:'0.65rem', fontWeight:800, letterSpacing:'1px', whiteSpace:'nowrap' }}>MOST IMPORTANT</div>}
                    <div style={{ fontSize: featured ? '1.6rem' : '1.3rem', marginBottom:4 }}>{icon}</div>
                    <div style={{ fontFamily:'var(--font-display)', fontSize: featured ? 'clamp(2rem,6vw,3rem)' : 'clamp(1.5rem,4vw,2.2rem)', fontWeight:800, color, lineHeight:1 }}>{val}</div>
                    <div style={{ color:'#374151', fontSize:'0.82rem', fontWeight:700, marginTop:6, marginBottom:6 }}>{label}</div>
                    <div style={{ display:'inline-flex', alignItems:'center', gap:4, background: trendUp ? '#DCFCE7' : '#FEE2E2', borderRadius:50, padding:'2px 10px', fontSize:'0.72rem', fontWeight:800, color: trendUp ? '#16A34A' : '#DC2626' }}>
                      {trendUp ? '↑' : '↓'} {trend} this week
                    </div>
                  </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FEATURES ── */}
        <section style={{ padding:'clamp(3rem,7vw,5rem) clamp(1rem,5vw,2rem)', maxWidth:1200, margin:'0 auto' }}>
          <div style={{ textAlign:'center', marginBottom:'clamp(2.5rem,6vw,4rem)' }}>
            <h2 style={{ fontSize:'clamp(2.5rem, 8vw, 4.5rem)', fontWeight:800, color:'var(--ink)', fontFamily:"'Plus Jakarta Sans', sans-serif", letterSpacing:'-2px', textTransform:'uppercase', lineHeight:1, marginBottom:'10px' }}>
              Why Choose Us
            </h2>
            <p style={{ fontSize:'clamp(1rem, 2vw, 1.25rem)', color:'var(--muted)', fontWeight:500, letterSpacing:'0.5px' }}>
              Everything for a Comfortable Stay
            </p>
          </div>
          <div className="grid-3">
            {FEATURES.map(({ icon, title, desc, color, bg, border, highlight }) => (
                <div key={title} className="card" style={{ padding: highlight ? '2rem' : '1.75rem', cursor:'default', background: highlight ? color : bg, border: highlight ? `2px solid ${color}` : `1px solid ${border}`, boxShadow: highlight ? `0 8px 30px ${color}40` : 'none', transform: highlight ? 'scale(1.03)' : 'scale(1)', transition:'var(--transition)', position:'relative', zIndex: highlight ? 1 : 0 }}
                     onMouseEnter={e => { e.currentTarget.style.transform = highlight ? 'scale(1.05) translateY(-4px)' : 'translateY(-4px)'; if(!highlight) e.currentTarget.style.boxShadow = 'var(--shadow-lg)' }}
                     onMouseLeave={e => { e.currentTarget.style.transform = highlight ? 'scale(1.03)' : ''; e.currentTarget.style.boxShadow = highlight ? `0 8px 30px ${color}40` : 'none' }}
                >
                  {highlight && <div style={{ position:'absolute', top:12, right:14, background:'rgba(255,255,255,0.25)', borderRadius:50, padding:'2px 10px', fontSize:'0.68rem', fontWeight:800, color:'white', letterSpacing:'1px' }}>⭐ TOP PICK</div>}
                  <div style={{ width:52, height:52, borderRadius:14, background: highlight ? 'rgba(255,255,255,0.2)' : `${color}18`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.6rem', marginBottom:'1rem', border:`1px solid ${highlight ? 'rgba(255,255,255,0.3)' : color+'30'}` }}>{icon}</div>
                  <h3 style={{ fontSize: highlight ? '1.1rem' : '1rem', marginBottom:'0.5rem', color: highlight ? 'white' : '#111827', fontFamily:'var(--font-head)', fontWeight:800 }}>{title}</h3>
                  <p style={{ color: highlight ? 'rgba(255,255,255,0.85)' : '#374151', fontSize:'0.85rem', lineHeight:1.65 }}>{desc}</p>
                </div>
            ))}
          </div>
        </section>

        {/* ── FEATURED PGs ── */}
        {!loading && pgs.length > 0 && (
            <section style={{ padding:'clamp(2.5rem,6vw,4.5rem) clamp(1rem,5vw,2rem)',background:'linear-gradient(180deg,#F0EEFF 0%,#F7F6FC 100%)' }}>
              <div style={{ maxWidth:1200,margin:'0 auto' }}>
                <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'2rem',flexWrap:'wrap',gap:'1rem' }}>
                  <div>
                    <div style={{ display:'inline-block',background:'var(--grad-indigo)',borderRadius:50,padding:'0.25rem 1rem',marginBottom:'0.5rem',color:'white',fontSize:'0.72rem',fontWeight:800,letterSpacing:'1.5px',textTransform:'uppercase' }}>Featured</div>
                    <h2 style={{ fontSize:'clamp(1.3rem,3vw,1.85rem)',color:'var(--ink)',fontFamily:'var(--font-display)',letterSpacing:'-0.5px' }}>Top PG Listings</h2>
                  </div>
                  {!isAdmin && <button className="btn btn-ghost" onClick={() => navigate('pg-list')}>View All →</button>}
                </div>
                <div className="grid-3">
                  {pgs.slice(0,3).map((pg, i) => (
                      <div key={pg.id} className="card pg-card" onClick={() => navigate('pg-detail', pg.id)}>
                        <div className="pg-card-img" style={{ background: GRAD_LIST[i % 3] }}>
                          {Array.isArray(pg.images) && pg.images.length > 0 && (
                            <img src={pg.images[0]} alt={pg.name} style={{ width:'100%',height:'100%',objectFit:'cover',opacity:0.9 }} />
                          )}
                          <div className="pg-price-badge">₹{pg.price?.toLocaleString()}/bed</div>
                        </div>
                        <div className="pg-card-body">
                          <h3>{pg.name}</h3>
                          <div className="pg-location">📍 {pg.address}, {pg.city}</div>
                          {pg.category && <span className="badge badge-purple" style={{ marginBottom:'0.65rem',display:'inline-block' }}>{pg.category.name}</span>}
                          <p className="pg-desc">{pg.description || 'Comfortable PG with all modern amenities.'}</p>
                          <button className="btn btn-primary btn-sm" style={{ width:'100%',justifyContent:'center',marginTop:'0.25rem' }}>View Details →</button>
                        </div>
                      </div>
                  ))}
                </div>
              </div>
            </section>
        )}

        {/* ── CTA ── */}
        {!user && (
            <section style={{ padding:'clamp(3.5rem,8vw,6rem) clamp(1rem,5vw,2rem)',textAlign:'center',background:'white' }}>
              <div style={{ maxWidth:600,margin:'0 auto' }}>
                <div style={{ width:72,height:72,borderRadius:20,background:'var(--grad-indigo)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'2rem',margin:'0 auto 1.5rem',boxShadow:'0 8px 30px rgba(61,46,172,0.35)' }}>🚀</div>
                <h2 style={{ fontSize:'clamp(1.5rem,4vw,2.2rem)',marginBottom:'0.875rem',color:'var(--ink)',fontFamily:"'Plus Jakarta Sans', sans-serif",letterSpacing:'-0.5px' }}>Ready to Find Your PG?</h2>
                <p style={{ color:'var(--muted)',marginBottom:'2rem',lineHeight:1.8,fontSize:'1rem' }}>Join thousands of happy tenants who found their perfect home with us.</p>
                <div style={{ display:'flex',gap:'1rem',justifyContent:'center',flexWrap:'wrap' }}>
                  <button className="btn btn-primary" style={{ padding:'0.9rem 2.5rem',fontSize:'1rem' }} onClick={() => navigate('register')}>Create Free Account</button>
                  <button className="btn btn-ghost" onClick={() => navigate('pg-list')}>Browse PGs</button>
                </div>
              </div>
            </section>
        )}

        {/* ══════════════════════════════════════════
           PG FOOTER SECTION
          ══════════════════════════════════════════ */}


      </div>
  )
}