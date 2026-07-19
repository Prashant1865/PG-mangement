/**
 * AnalyticsDashboard.jsx
 *
 * SETUP:
 *   npm install recharts
 *
 * USAGE in App.jsx:
 *   import AnalyticsDashboard from './pages/AnalyticsDashboard'
 *   <Route path="/analytics" element={
 *     <AdminRoute user={user}>
 *       <AnalyticsDashboard user={user} navigate={navigate} />
 *     </AdminRoute>
 *   } />
 *
 * AdminDashboard mein tab add karo:
 *   const adminTabs = [...existing tabs, ['analytics', '📊 Analytics']]
 *   {tab === 'analytics' && <AnalyticsDashboard user={user} navigate={navigate} />}
 */

import { useState, useEffect } from 'react'
import {
  AreaChart, Area,
  BarChart, Bar,
  PieChart, Pie, Cell, Tooltip as PieTooltip, Legend as PieLegend,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend
} from 'recharts'
import { api } from '../api'

// ── Color Palette ─────────────────────────────────────────────────────────────
const COLORS = {
  purple:  '#7C3AED',
  teal:    '#0D9488',
  amber:   '#F59E0B',
  rose:    '#F43F5E',
  blue:    '#3B82F6',
  green:   '#10B981',
  gray:    '#6B7280',
  orange:  '#F97316',
}

const PIE_COLORS_COMPLAINT  = [COLORS.rose,   COLORS.amber,  COLORS.green]
const PIE_COLORS_MAINTENANCE = [COLORS.orange, COLORS.blue,   COLORS.teal]
const RATING_COLORS          = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#10B981']

// ── Custom Tooltip ────────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label, prefix = '', suffix = '' }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--color-background-primary, #fff)',
      border: '0.5px solid var(--color-border-secondary, #e5e7eb)',
      borderRadius: 10,
      padding: '10px 14px',
      fontSize: 13,
      boxShadow: '0 4px 16px rgba(0,0,0,0.08)'
    }}>
      <p style={{ fontWeight: 600, marginBottom: 4, color: 'var(--color-text-primary, #111)' }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, margin: '2px 0' }}>
          {p.name}: {prefix}{typeof p.value === 'number'
            ? p.value.toLocaleString('en-IN')
            : p.value}{suffix}
        </p>
      ))}
    </div>
  )
}

// ── KPI Card ──────────────────────────────────────────────────────────────────
const KpiCard = ({ icon, label, value, sub, accent = COLORS.purple, trend }) => (
  <div style={{
    background: 'var(--color-background-primary, #fff)',
    border: '0.5px solid var(--color-border-tertiary, #e5e7eb)',
    borderRadius: 14,
    padding: '1.25rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: 4
  }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <span style={{
        width: 40, height: 40, borderRadius: 10,
        background: accent + '18',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 18
      }}>{icon}</span>
      {trend !== undefined && (
        <span style={{
          fontSize: 12, fontWeight: 600, padding: '2px 8px', borderRadius: 20,
          background: trend >= 0 ? '#D1FAE5' : '#FEE2E2',
          color: trend >= 0 ? '#065F46' : '#991B1B'
        }}>
          {trend >= 0 ? '▲' : '▼'} {Math.abs(trend)}%
        </span>
      )}
    </div>
    <p style={{ fontSize: 26, fontWeight: 800, color: accent, margin: '8px 0 2px', letterSpacing: '-0.5px' }}>
      {value}
    </p>
    <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary, #111)', margin: 0 }}>{label}</p>
    {sub && <p style={{ fontSize: 12, color: 'var(--color-text-secondary, #6b7280)', margin: 0 }}>{sub}</p>}
  </div>
)

// ── Section Heading ───────────────────────────────────────────────────────────
const SectionHead = ({ title, sub }) => (
  <div style={{ marginBottom: '1.25rem' }}>
    <h2 style={{
      fontSize: 16, fontWeight: 700,
      color: 'var(--color-text-primary, #111)',
      margin: 0, marginBottom: 4
    }}>{title}</h2>
    {sub && <p style={{ fontSize: 13, color: 'var(--color-text-secondary, #6b7280)', margin: 0 }}>{sub}</p>}
  </div>
)

// ── Donut Helper ──────────────────────────────────────────────────────────────
const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null
  const RADIAN = Math.PI / 180
  const radius = innerRadius + (outerRadius - innerRadius) * 0.55
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────
export default function AnalyticsDashboard({ user }) {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')
  const [period, setPeriod]   = useState('6m') // future use — filter buttons

  useEffect(() => {
    setLoading(true)
    api.get('/admin/dashboard/charts')
      .then(d => { setData(d); setError('') })
      .catch(e => setError(e.message || 'Analytics load nahi hui'))
      .finally(() => setLoading(false))
  }, [])

  // ── Loading ──────────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ padding: '3rem 0', textAlign: 'center', color: 'var(--color-text-secondary, #6b7280)' }}>
      <div style={{
        width: 36, height: 36, borderRadius: '50%',
        border: '3px solid var(--color-border-tertiary, #e5e7eb)',
        borderTopColor: COLORS.purple,
        animation: 'spin 0.8s linear infinite',
        margin: '0 auto 12px'
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      Analytics load ho rahi hai...
    </div>
  )

  if (error) return (
    <div style={{ padding: '2rem', textAlign: 'center', color: COLORS.rose }}>
      ⚠️ {error}
      <br />
      <button onClick={() => window.location.reload()}
        style={{ marginTop: 12, padding: '6px 16px', borderRadius: 8, cursor: 'pointer' }}>
        Retry
      </button>
    </div>
  )

  if (!data) return null

  // ── Derived data ─────────────────────────────────────────────────────────
  const monthlyChartData = (data.monthLabels || []).map((m, i) => ({
    month: m,
    bookings: data.monthlyBookings?.[i] ?? 0,
    revenue:  Math.round(data.monthlyRevenue?.[i] ?? 0),
  }))

  const occupancyData = [
    { name: 'Booked',    value: data.bookedBeds    ?? 0, color: COLORS.orange },
    { name: 'Available', value: data.availableBeds ?? 0, color: COLORS.green  },
  ]

  const complaintData = [
    { name: 'Open',        value: data.openComplaints        ?? 0 },
    { name: 'In Progress', value: data.inProgressComplaints  ?? 0 },
    { name: 'Resolved',    value: data.resolvedComplaints    ?? 0 },
  ]

  const maintenanceData = [
    { name: 'Open',        value: data.openMaintenance        ?? 0 },
    { name: 'In Progress', value: data.inProgressMaintenance  ?? 0 },
    { name: 'Completed',   value: data.completedMaintenance   ?? 0 },
  ]

  const ratingData = [1, 2, 3, 4, 5].map((star, i) => ({
    star: `${star}★`,
    count: data.ratingDistribution?.[i] ?? 0,
  }))

  const radarData = [
    { subject: 'Bookings',    value: Math.min(monthlyChartData.reduce((a,b) => a + b.bookings, 0), 100) },
    { subject: 'Occupancy',   value: data.occupancyRate ?? 0 },
    { subject: 'Complaints',  value: Math.max(0, 100 - ((data.openComplaints ?? 0) * 10)) },
    { subject: 'Maintenance', value: Math.max(0, 100 - ((data.openMaintenance ?? 0) * 10)) },
    { subject: 'Rating',      value: ((data.averageRating ?? 0) / 5) * 100 },
  ]

  const totalRevenue   = monthlyChartData.reduce((a, b) => a + b.revenue, 0)
  const totalBookings  = monthlyChartData.reduce((a, b) => a + b.bookings, 0)
  const totalComplaints = (data.openComplaints ?? 0) + (data.inProgressComplaints ?? 0) + (data.resolvedComplaints ?? 0)
  const resolutionRate  = totalComplaints > 0
    ? Math.round(((data.resolvedComplaints ?? 0) / totalComplaints) * 100) : 0

  const card = {
    background: 'var(--color-background-primary, #fff)',
    border: '0.5px solid var(--color-border-tertiary, #e5e7eb)',
    borderRadius: 14,
    padding: '1.5rem',
  }

  const grid2 = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }
  const grid4 = { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', paddingBottom: '3rem' }}>

      {/* ── Header ─────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0, color: 'var(--color-text-primary, #111)' }}>
            📊 Analytics Dashboard
          </h1>
          <p style={{ fontSize: 13, color: 'var(--color-text-secondary, #6b7280)', margin: '4px 0 0' }}>
            Last 6 months ka data — real-time
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['6m'].map(p => (
            <button key={p} onClick={() => setPeriod(p)} style={{
              padding: '6px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer',
              background: period === p ? COLORS.purple : 'transparent',
              color: period === p ? '#fff' : 'var(--color-text-secondary, #6b7280)',
              border: `0.5px solid ${period === p ? COLORS.purple : 'var(--color-border-secondary, #d1d5db)'}`,
            }}>{p === '6m' ? 'Last 6 months' : p}</button>
          ))}
        </div>
      </div>

      {/* ── KPI Cards ──────────────────────────────────────────────── */}
      <div style={{ ...grid4, marginBottom: '1.5rem' }}>
        <KpiCard icon="💰" label="Total Revenue"   value={`₹${totalRevenue.toLocaleString('en-IN')}`} sub="Last 6 months" accent={COLORS.amber} />
        <KpiCard icon="📋" label="Total Bookings"  value={totalBookings} sub="Confirmed bookings" accent={COLORS.purple} />
        <KpiCard icon="🛏️" label="Bed Occupancy"  value={`${data.occupancyRate ?? 0}%`} sub={`${data.bookedBeds ?? 0} / ${data.totalBeds ?? 0} beds`} accent={COLORS.orange} />
        <KpiCard icon="⭐" label="Avg Rating"      value={data.averageRating ?? 0} sub={`${resolutionRate}% complaints resolved`} accent={COLORS.teal} />
      </div>

      {/* ── Revenue + Bookings Area Chart ──────────────────────────── */}
      <div style={{ ...card, marginBottom: '1.25rem' }}>
        <SectionHead title="Monthly Bookings & Revenue" sub="Last 6 months ka trend" />
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={monthlyChartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="gradPurple" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={COLORS.purple} stopOpacity={0.25} />
                <stop offset="95%" stopColor={COLORS.purple} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradAmber" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={COLORS.amber} stopOpacity={0.25} />
                <stop offset="95%" stopColor={COLORS.amber} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-tertiary, #f3f4f6)" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: COLORS.gray }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="left"  tick={{ fontSize: 12, fill: COLORS.gray }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: COLORS.gray }} axisLine={false} tickLine={false}
                   tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: 13, paddingTop: 12 }} />
            <Area yAxisId="left"  type="monotone" dataKey="bookings" name="Bookings"
                  stroke={COLORS.purple} fill="url(#gradPurple)" strokeWidth={2.5} dot={{ r: 4, fill: COLORS.purple }} />
            <Area yAxisId="right" type="monotone" dataKey="revenue"  name="Revenue (₹)"
                  stroke={COLORS.amber}  fill="url(#gradAmber)"  strokeWidth={2.5} dot={{ r: 4, fill: COLORS.amber }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* ── Row 2: Occupancy Donut + Rating Bar ────────────────────── */}
      <div style={{ ...grid2, marginBottom: '1.25rem' }}>

        {/* Bed Occupancy Donut */}
        <div style={card}>
          <SectionHead title="Bed Occupancy" sub={`${data.totalBeds ?? 0} total beds`} />
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={occupancyData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                   dataKey="value" labelLine={false} label={renderCustomLabel}>
                {occupancyData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <PieTooltip formatter={(value, name) => [value + ' beds', name]} />
              <PieLegend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginTop: 4 }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 20, fontWeight: 800, color: COLORS.orange, margin: 0 }}>{data.bookedBeds ?? 0}</p>
              <p style={{ fontSize: 12, color: COLORS.gray, margin: 0 }}>Booked</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: 20, fontWeight: 800, color: COLORS.green, margin: 0 }}>{data.availableBeds ?? 0}</p>
              <p style={{ fontSize: 12, color: COLORS.gray, margin: 0 }}>Available</p>
            </div>
          </div>
        </div>

        {/* Rating Distribution */}
        <div style={card}>
          <SectionHead title="Rating Distribution" sub={`Avg: ${data.averageRating ?? 0}★`} />
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={ratingData} layout="vertical" margin={{ top: 0, right: 16, left: 8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--color-border-tertiary, #f3f4f6)" />
              <XAxis type="number" tick={{ fontSize: 12, fill: COLORS.gray }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="star" tick={{ fontSize: 13, fill: COLORS.gray }} axisLine={false} tickLine={false} width={28} />
              <Tooltip content={<CustomTooltip suffix=" reviews" />} />
              <Bar dataKey="count" name="Reviews" radius={[0, 6, 6, 0]} maxBarSize={20}>
                {ratingData.map((_, i) => (
                  <Cell key={i} fill={RATING_COLORS[i]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          {/* Avg Rating display */}
          <div style={{ textAlign: 'center', marginTop: 8 }}>
            <span style={{ fontSize: 22, fontWeight: 800, color: COLORS.amber }}>
              {'★'.repeat(Math.round(data.averageRating ?? 0))}{'☆'.repeat(5 - Math.round(data.averageRating ?? 0))}
            </span>
          </div>
        </div>
      </div>

      {/* ── Row 3: Complaints + Maintenance Pie ────────────────────── */}
      <div style={{ ...grid2, marginBottom: '1.25rem' }}>

        {/* Complaints Breakdown */}
        <div style={card}>
          <SectionHead title="Complaint Status" sub={`${totalComplaints} total complaints`} />
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={complaintData} cx="50%" cy="50%" outerRadius={80}
                   dataKey="value" labelLine={false} label={renderCustomLabel}>
                {complaintData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS_COMPLAINT[i]} />
                ))}
              </Pie>
              <PieTooltip formatter={(value, name) => [value, name]} />
              <PieLegend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
          {/* Resolution progress bar */}
          <div style={{ marginTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: COLORS.gray, marginBottom: 4 }}>
              <span>Resolution rate</span>
              <span style={{ fontWeight: 700, color: COLORS.green }}>{resolutionRate}%</span>
            </div>
            <div style={{ height: 6, background: '#f3f4f6', borderRadius: 99 }}>
              <div style={{ height: '100%', width: `${resolutionRate}%`, background: COLORS.green, borderRadius: 99, transition: 'width 0.8s ease' }} />
            </div>
          </div>
        </div>

        {/* Maintenance Breakdown */}
        <div style={card}>
          <SectionHead title="Maintenance Status"
            sub={`${(data.openMaintenance ?? 0) + (data.inProgressMaintenance ?? 0) + (data.completedMaintenance ?? 0)} total requests`} />
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={maintenanceData} cx="50%" cy="50%" outerRadius={80}
                   dataKey="value" labelLine={false} label={renderCustomLabel}>
                {maintenanceData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS_MAINTENANCE[i]} />
                ))}
              </Pie>
              <PieTooltip formatter={(value, name) => [value, name]} />
              <PieLegend iconType="circle" iconSize={10} wrapperStyle={{ fontSize: 13 }} />
            </PieChart>
          </ResponsiveContainer>
          {/* Status pills */}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 12, flexWrap: 'wrap' }}>
            {[
              { label: 'Open', value: data.openMaintenance ?? 0, color: COLORS.orange },
              { label: 'WIP',  value: data.inProgressMaintenance ?? 0, color: COLORS.blue },
              { label: 'Done', value: data.completedMaintenance ?? 0, color: COLORS.teal },
            ].map(({ label, value, color }) => (
              <div key={label} style={{ padding: '4px 12px', borderRadius: 99, background: color + '18', border: `1px solid ${color}40` }}>
                <span style={{ fontSize: 13, fontWeight: 700, color }}>{value}</span>
                <span style={{ fontSize: 12, color: COLORS.gray, marginLeft: 4 }}>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Row 4: Health Radar ─────────────────────────────────────── */}
      <div style={card}>
        <SectionHead title="PG Health Score" sub="Saare metrics ek jagah — radar chart" />
        <ResponsiveContainer width="100%" height={280}>
          <RadarChart data={radarData} cx="50%" cy="50%" outerRadius={100}>
            <PolarGrid stroke="var(--color-border-tertiary, #e5e7eb)" />
            <PolarAngleAxis dataKey="subject" tick={{ fontSize: 13, fill: COLORS.gray, fontWeight: 600 }} />
            <Radar name="Health" dataKey="value" stroke={COLORS.purple} fill={COLORS.purple} fillOpacity={0.18} strokeWidth={2} />
            <Tooltip formatter={v => [`${Math.round(v)}`, 'Score']} />
          </RadarChart>
        </ResponsiveContainer>
        <p style={{ fontSize: 12, color: COLORS.gray, textAlign: 'center', marginTop: 4 }}>
          A higher score indicates better performance, while open complaints or maintenance requests reduce the score
        </p>
      </div>

    </div>
  )
}