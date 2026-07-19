import { useState, useEffect, useRef } from 'react'
import { api } from '../api'

// ============================================================
// AI HELPER — Google Gemini (FREE)
// ============================================================
const GEMINI_API_KEY = 'AIzaSyAxEklZfDWsEosCq-DO6Dta6Q4Q77d70Ms'

async function callClaude(systemPrompt, userMessage) {
    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: systemPrompt + '\n\nUser: ' + userMessage }]
                }],
                generationConfig: {
                    maxOutputTokens: 1000,
                    temperature: 0.7,
                }
            })
        }
    )
    if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error?.message || 'Gemini API error')
    }
    const data = await response.json()
    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'AI response nahi mili. Please try again.'
}

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function AiFeatures({ user, navigate }) {
    const [activeTab, setActiveTab] = useState('recommender')

    const tabs = [
        { id: 'recommender',    icon: '🏠', label: 'PG Recommender' },
        { id: 'chatbot',        icon: '💬', label: 'AI Chatbot' },
        { id: 'complaint-ai',   icon: '📝', label: 'Complaint AI' },
        { id: 'pricing',        icon: '💰', label: 'Pricing Advisor' },
        { id: 'revenue',        icon: '📊', label: 'Revenue Forecast' },
        { id: 'sentiment',      icon: '⭐', label: 'Review Sentiment' },
    ]

    return (
        <div style={{ maxWidth: 900, margin: '0 auto', padding: '2rem 1rem' }}>
            {/* Header */}
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'inline-block', background: 'linear-gradient(135deg,#7C3AED,#2563EB)', borderRadius: 50, padding: '0.3rem 1.2rem', color: 'white', fontSize: '0.75rem', fontWeight: 800, letterSpacing: '1px', marginBottom: '0.75rem' }}>
                    🤖 AI POWERED
                </div>
                <h1 style={{ fontSize: 'clamp(1.5rem,4vw,2rem)', color: 'var(--deep)', fontFamily: 'Poppins,sans-serif', marginBottom: '0.5rem' }}>
                    AI Features
                </h1>
                <p style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>
                    Google Gemini AI se powered — Smart suggestions, chatbot, aur zyada!
                </p>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem', background: 'var(--warm)', padding: '0.5rem', borderRadius: 'var(--radius)' }}>
                {tabs.map(t => (
                    <button key={t.id} onClick={() => setActiveTab(t.id)}
                            style={{ flex: 1, minWidth: 120, padding: '0.6rem 0.75rem', borderRadius: 10, border: 'none', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 700, fontFamily: 'Nunito,sans-serif',
                                background: activeTab === t.id ? 'white' : 'transparent',
                                color: activeTab === t.id ? 'var(--deep)' : 'var(--muted)',
                                boxShadow: activeTab === t.id ? 'var(--shadow)' : 'none',
                                transition: 'all 0.2s'
                            }}>
                        {t.icon} {t.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            {activeTab === 'recommender'  && <PgRecommender user={user} navigate={navigate} />}
            {activeTab === 'chatbot'      && <AiChatbot user={user} />}
            {activeTab === 'complaint-ai' && <ComplaintAI user={user} />}
            {activeTab === 'pricing'      && <PricingAdvisor />}
            {activeTab === 'revenue'      && <RevenueForecast />}
            {activeTab === 'sentiment'    && <ReviewSentiment />}
        </div>
    )
}

// ============================================================
// 1. SMART PG RECOMMENDER
// ============================================================
function PgRecommender({ user, navigate }) {
    const [form, setForm] = useState({ city: '', budget: '', gender: user?.gender || '', preference: '' })
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState('')
    const [pgs, setPgs] = useState([])

    useEffect(() => {
        api.get('/pg').then(d => setPgs(Array.isArray(d) ? d : [])).catch(() => {})
    }, [])

    const handleRecommend = async () => {
        if (!form.city.trim()) { alert('City daalo!'); return }
        setLoading(true); setResult('')
        try {
            const pgList = pgs.map(p => `- ${p.name} | City: ${p.city} | Price: ₹${p.price}/month | Category: ${p.category?.name || 'General'}`).join('\n')
            const systemPrompt = `Tum ek PG Management System ke smart assistant ho. Tumhare paas yeh PGs available hain:\n${pgList}\n\nUser ki requirements ke hisaab se best PGs recommend karo. Hindi aur English mix mein jawab do. Friendly tone rakho. Agar koi PG perfectly match kare toh clearly bolo. Max 5 PGs suggest karo.`
            const userMsg = `Mujhe PG chahiye:\n- City: ${form.city}\n- Budget: ${form.budget ? '₹' + form.budget + '/month' : 'Koi bhi'}\n- Gender: ${form.gender || 'Koi bhi'}\n- Special preference: ${form.preference || 'Koi nahi'}\n\nBest PG recommend karo.`
            const response = await callClaude(systemPrompt, userMsg)
            setResult(response)
        } catch(e) { setResult('Error: ' + e.message) }
        finally { setLoading(false) }
    }

    return (
        <div className="card" style={{ padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.1rem', color: 'var(--deep)', fontWeight: 700, marginBottom: '0.4rem' }}>🏠 Smart PG Recommender</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Apni requirements batao — AI best PG suggest karega!</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">🏙️ City *</label>
                    <input className="form-input" placeholder="Pune, Mumbai..." value={form.city} onChange={e => setForm({...form, city: e.target.value})} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">💰 Budget (₹/month)</label>
                    <input className="form-input" type="number" placeholder="e.g. 8000" value={form.budget} onChange={e => setForm({...form, budget: e.target.value})} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">⚧ Gender</label>
                    <select className="form-select" value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}>
                        <option value="">Any</option>
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                    </select>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">✨ Special Preference</label>
                    <input className="form-input" placeholder="AC, WiFi, Veg food..." value={form.preference} onChange={e => setForm({...form, preference: e.target.value})} />
                </div>
            </div>

            <button className="btn btn-primary" onClick={handleRecommend} disabled={loading} style={{ width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg,#7C3AED,#2563EB)' }}>
                {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderTopColor: 'white', borderColor: 'rgba(255,255,255,0.3)' }} /> AI Recommend kar raha hai...</> : '🤖 AI se Best PG Dhundho'}
            </button>

            {result && (
                <div style={{ marginTop: '1.25rem', background: '#F3F0FF', border: '1.5px solid #DDD6FE', borderRadius: 12, padding: '1.25rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--purple)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.75rem' }}>🤖 AI Recommendation</div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--deep)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{result}</div>
                </div>
            )}
        </div>
    )
}

// ============================================================
// 2. AI CHATBOT
// ============================================================
function AiChatbot({ user }) {
    const [messages, setMessages] = useState([
        { role: 'assistant', text: `Namaste ${user?.name || 'Guest'}! 👋 Main tumhara PG Management AI Assistant hoon. Kaise help kar sakta hoon?\n\nYeh puch sakte ho:\n• Booking kaise karein?\n• PG rules kya hain?\n• Complaint kaise karein?\n• Koi bhi sawaal!` }
    ])
    const [input, setInput] = useState('')
    const [loading, setLoading] = useState(false)
    const bottomRef = useRef(null)

    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

    const sendMessage = async () => {
        if (!input.trim()) return
        const userMsg = input.trim()
        setInput('')
        setMessages(prev => [...prev, { role: 'user', text: userMsg }])
        setLoading(true)

        try {
            const history = messages.slice(-6).map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`).join('\n')
            const systemPrompt = `Tum PG Management System ke helpful AI assistant ho. Tumhara naam "PG Assistant" hai.
Tum in topics pe help karte ho:
- PG booking process
- Room aur bed selection
- Complaint submit karna
- Rent payment
- PG rules aur policies
- General queries

Hinglish mein baat karo (Hindi + English mix). Friendly aur helpful raho. Short aur clear answers do.
Conversation history:\n${history}`
            const response = await callClaude(systemPrompt, userMsg)
            setMessages(prev => [...prev, { role: 'assistant', text: response }])
        } catch(e) {
            setMessages(prev => [...prev, { role: 'assistant', text: 'Sorry, kuch error ho gaya. Please try again! 🙏\n\nError: ' + e.message }])
        }
        setLoading(false)
    }

    return (
        <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ padding: '1rem 1.25rem', background: 'linear-gradient(135deg,#7C3AED,#2563EB)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem' }}>🤖</div>
                <div>
                    <div style={{ color: 'white', fontWeight: 700, fontSize: '0.95rem' }}>PG AI Assistant</div>
                    <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.75rem' }}>● Online — Gemini 1.5 Flash</div>
                </div>
            </div>

            {/* Messages */}
            <div style={{ height: 380, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', background: '#FAFAFA' }}>
                {messages.map((msg, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                        <div style={{
                            maxWidth: '75%', padding: '0.75rem 1rem', borderRadius: msg.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                            background: msg.role === 'user' ? 'linear-gradient(135deg,#7C3AED,#2563EB)' : 'white',
                            color: msg.role === 'user' ? 'white' : 'var(--deep)',
                            fontSize: '0.875rem', lineHeight: 1.6, whiteSpace: 'pre-wrap',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
                        }}>
                            {msg.text}
                        </div>
                    </div>
                ))}
                {loading && (
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                        <div style={{ background: 'white', padding: '0.75rem 1rem', borderRadius: '18px 18px 18px 4px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                            <div style={{ display: 'flex', gap: 4 }}>
                                {[0,1,2].map(i => <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: '#7C3AED', animation: `bounce 1s ${i*0.2}s infinite` }} />)}
                            </div>
                        </div>
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div style={{ padding: '0.75rem 1rem', borderTop: '1px solid var(--border)', display: 'flex', gap: '0.5rem', background: 'white' }}>
                <input className="form-input" placeholder="Message likho..." value={input}
                       onChange={e => setInput(e.target.value)}
                       onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                       style={{ flex: 1, margin: 0 }} disabled={loading} />
                <button className="btn btn-primary" onClick={sendMessage} disabled={loading || !input.trim()}
                        style={{ background: 'linear-gradient(135deg,#7C3AED,#2563EB)', padding: '0.5rem 1rem' }}>
                    Send ➤
                </button>
            </div>

            <style>{`@keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }`}</style>
        </div>
    )
}

// ============================================================
// 3. AUTO COMPLAINT CATEGORIZATION
// ============================================================
function ComplaintAI({ user }) {
    const [complaint, setComplaint] = useState('')
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState(null)

    const analyzeComplaint = async () => {
        if (!complaint.trim()) { alert('Complaint likho!'); return }
        setLoading(true); setResult(null)
        try {
            const systemPrompt = `Tum ek PG complaint analyzer ho. User ki complaint analyze karo aur JSON format mein return karo:
{
  "category": "MAINTENANCE/NOISE/CLEANLINESS/SECURITY/FOOD/INTERNET/OTHER",
  "priority": "LOW/MEDIUM/HIGH/URGENT",
  "sentiment": "POSITIVE/NEUTRAL/NEGATIVE/VERY_NEGATIVE",
  "summary": "2-3 line summary Hindi/English mein",
  "suggestion": "Admin ke liye suggestion kya karna chahiye",
  "estimatedResolutionDays": number
}
Sirf valid JSON return karo, koi aur text nahi. No markdown, no backticks.`

            const response = await callClaude(systemPrompt, `Complaint: ${complaint}`)
            const cleaned = response.replace(/```json|```/g, '').trim()
            const parsed = JSON.parse(cleaned)
            setResult(parsed)
        } catch(e) { alert('Analysis failed: ' + e.message) }
        finally { setLoading(false) }
    }

    const priorityColors = { LOW: '#059669', MEDIUM: '#D97706', HIGH: '#DC2626', URGENT: '#7C3AED' }
    const sentimentColors = { POSITIVE: '#059669', NEUTRAL: '#6B7280', NEGATIVE: '#D97706', VERY_NEGATIVE: '#DC2626' }

    return (
        <div className="card" style={{ padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.1rem', color: 'var(--deep)', fontWeight: 700, marginBottom: '0.4rem' }}>📝 AI Complaint Analyzer</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Complaint likho — AI automatically category, priority aur sentiment detect karega!</p>

            <div className="form-group">
                <label className="form-label">Apni Complaint Likho</label>
                <textarea className="form-input" rows={4} placeholder="e.g. Mere room mein 3 din se paani nahi aa raha hai, bahut problem ho rahi hai..." value={complaint} onChange={e => setComplaint(e.target.value)} style={{ resize: 'vertical' }} />
            </div>

            <button className="btn btn-primary" onClick={analyzeComplaint} disabled={loading} style={{ width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg,#7C3AED,#2563EB)' }}>
                {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderTopColor: 'white', borderColor: 'rgba(255,255,255,0.3)' }} /> Analyzing...</> : '🔍 AI se Analyze Karo'}
            </button>

            {result && (
                <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
                        <div style={{ background: '#F3F0FF', borderRadius: 10, padding: '0.875rem', textAlign: 'center' }}>
                            <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--purple)', textTransform: 'uppercase', marginBottom: 4 }}>Category</div>
                            <div style={{ fontWeight: 800, color: 'var(--deep)', fontSize: '0.9rem' }}>📂 {result.category}</div>
                        </div>
                        <div style={{ background: '#FFF1F2', borderRadius: 10, padding: '0.875rem', textAlign: 'center' }}>
                            <div style={{ fontSize: '0.65rem', fontWeight: 800, color: '#E11D48', textTransform: 'uppercase', marginBottom: 4 }}>Priority</div>
                            <div style={{ fontWeight: 800, color: priorityColors[result.priority] || '#6B7280', fontSize: '0.9rem' }}>🚨 {result.priority}</div>
                        </div>
                        <div style={{ background: '#ECFDF5', borderRadius: 10, padding: '0.875rem', textAlign: 'center' }}>
                            <div style={{ fontSize: '0.65rem', fontWeight: 800, color: '#059669', textTransform: 'uppercase', marginBottom: 4 }}>Sentiment</div>
                            <div style={{ fontWeight: 800, color: sentimentColors[result.sentiment] || '#6B7280', fontSize: '0.9rem' }}>💭 {result.sentiment}</div>
                        </div>
                    </div>
                    <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 10, padding: '1rem' }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#D97706', marginBottom: 6 }}>📋 SUMMARY</div>
                        <p style={{ fontSize: '0.875rem', color: 'var(--deep)' }}>{result.summary}</p>
                    </div>
                    <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 10, padding: '1rem' }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#059669', marginBottom: 6 }}>💡 SUGGESTION FOR ADMIN</div>
                        <p style={{ fontSize: '0.875rem', color: 'var(--deep)' }}>{result.suggestion}</p>
                        <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: 6 }}>⏱️ Estimated Resolution: {result.estimatedResolutionDays} days</p>
                    </div>
                </div>
            )}
        </div>
    )
}

// ============================================================
// 4. DYNAMIC PRICING ADVISOR
// ============================================================
function PricingAdvisor() {
    const [form, setForm] = useState({ city: '', currentPrice: '', occupancy: '', pgType: 'Co-ed', amenities: '' })
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState('')

    const getPricingAdvice = async () => {
        if (!form.city || !form.currentPrice) { alert('City aur current price daalo!'); return }
        setLoading(true); setResult('')
        try {
            const systemPrompt = `Tum ek PG pricing expert ho. Market trends, occupancy rates, aur amenities ke basis pe pricing advice do. Hinglish mein jawab do. Specific numbers do.`
            const userMsg = `Meri PG details:\n- City: ${form.city}\n- Current Price: ₹${form.currentPrice}/month\n- Current Occupancy: ${form.occupancy}%\n- PG Type: ${form.pgType}\n- Amenities: ${form.amenities || 'Basic'}\n\nKya mujhe price change karna chahiye? Market ke hisaab se optimal price kya hona chahiye? Revenue maximize karne ke tips bhi do.`
            const response = await callClaude(systemPrompt, userMsg)
            setResult(response)
        } catch(e) { setResult('Error: ' + e.message) }
        finally { setLoading(false) }
    }

    return (
        <div className="card" style={{ padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.1rem', color: 'var(--deep)', fontWeight: 700, marginBottom: '0.4rem' }}>💰 Dynamic Pricing Advisor</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>AI batayega ki tumhari PG ka optimal price kya hona chahiye!</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">🏙️ City</label>
                    <input className="form-input" placeholder="Pune, Mumbai..." value={form.city} onChange={e => setForm({...form, city: e.target.value})} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">💰 Current Price (₹/month)</label>
                    <input className="form-input" type="number" placeholder="8000" value={form.currentPrice} onChange={e => setForm({...form, currentPrice: e.target.value})} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">📊 Current Occupancy (%)</label>
                    <input className="form-input" type="number" placeholder="70" min="0" max="100" value={form.occupancy} onChange={e => setForm({...form, occupancy: e.target.value})} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">🏠 PG Type</label>
                    <select className="form-select" value={form.pgType} onChange={e => setForm({...form, pgType: e.target.value})}>
                        <option>Boys</option>
                        <option>Girls</option>
                        <option>Co-ed</option>
                    </select>
                </div>
                <div className="form-group" style={{ margin: 0, gridColumn: '1/-1' }}>
                    <label className="form-label">✨ Amenities</label>
                    <input className="form-input" placeholder="AC, WiFi, Geyser, Laundry..." value={form.amenities} onChange={e => setForm({...form, amenities: e.target.value})} />
                </div>
            </div>

            <button className="btn btn-primary" onClick={getPricingAdvice} disabled={loading} style={{ width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg,#F59E0B,#EF4444)' }}>
                {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderTopColor: 'white', borderColor: 'rgba(255,255,255,0.3)' }} /> AI Analyze kar raha hai...</> : '💡 Pricing Advice Lo'}
            </button>

            {result && (
                <div style={{ marginTop: '1.25rem', background: '#FFFBEB', border: '1.5px solid #FDE68A', borderRadius: 12, padding: '1.25rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#D97706', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.75rem' }}>💡 AI Pricing Advice</div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--deep)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{result}</div>
                </div>
            )}
        </div>
    )
}

// ============================================================
// 5. REVENUE FORECAST
// ============================================================
function RevenueForecast() {
    const [form, setForm] = useState({ currentRevenue: '', occupancy: '', totalBeds: '', avgRent: '', city: '' })
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState('')

    const getForecast = async () => {
        if (!form.currentRevenue) { alert('Current revenue daalo!'); return }
        setLoading(true); setResult('')
        try {
            const systemPrompt = `Tum ek PG business financial analyst ho. Revenue data ke basis pe realistic forecast do. Numbers aur percentages clearly mention karo. Hinglish mein jawab do.`
            const userMsg = `Meri PG business details:\n- City: ${form.city || 'Unknown'}\n- Current Monthly Revenue: ₹${form.currentRevenue}\n- Current Occupancy: ${form.occupancy}%\n- Total Beds: ${form.totalBeds}\n- Average Rent per bed: ₹${form.avgRent}/month\n\nNext 3 months ka revenue forecast do. Kya steps lene chahiye revenue badhane ke liye? Seasonal trends bhi batao.`
            const response = await callClaude(systemPrompt, userMsg)
            setResult(response)
        } catch(e) { setResult('Error: ' + e.message) }
        finally { setLoading(false) }
    }

    return (
        <div className="card" style={{ padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.1rem', color: 'var(--deep)', fontWeight: 700, marginBottom: '0.4rem' }}>📊 Revenue Forecast</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>AI next 3 months ka revenue predict karega aur growth tips dega!</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                {[
                    { key: 'city', label: '🏙️ City', placeholder: 'Pune', type: 'text' },
                    { key: 'currentRevenue', label: '💰 Monthly Revenue (₹)', placeholder: '50000', type: 'number' },
                    { key: 'occupancy', label: '📊 Occupancy (%)', placeholder: '75', type: 'number' },
                    { key: 'totalBeds', label: '🛏️ Total Beds', placeholder: '20', type: 'number' },
                    { key: 'avgRent', label: '💵 Avg Rent/Bed (₹)', placeholder: '8000', type: 'number' },
                ].map(f => (
                    <div key={f.key} className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">{f.label}</label>
                        <input className="form-input" type={f.type} placeholder={f.placeholder} value={form[f.key]} onChange={e => setForm({...form, [f.key]: e.target.value})} />
                    </div>
                ))}
            </div>

            <button className="btn btn-primary" onClick={getForecast} disabled={loading} style={{ width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg,#059669,#2563EB)' }}>
                {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderTopColor: 'white', borderColor: 'rgba(255,255,255,0.3)' }} /> Forecasting...</> : '📈 Revenue Forecast Dekho'}
            </button>

            {result && (
                <div style={{ marginTop: '1.25rem', background: '#ECFDF5', border: '1.5px solid #A7F3D0', borderRadius: 12, padding: '1.25rem' }}>
                    <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#059669', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.75rem' }}>📊 AI Revenue Forecast</div>
                    <div style={{ fontSize: '0.9rem', color: 'var(--deep)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{result}</div>
                </div>
            )}
        </div>
    )
}

// ============================================================
// 6. REVIEW SENTIMENT ANALYSIS
// ============================================================
function ReviewSentiment() {
    const [pgs, setPgs] = useState([])
    const [selectedPg, setSelectedPg] = useState('')
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState(null)
    const [manualReview, setManualReview] = useState('')

    useEffect(() => {
        api.get('/pg').then(d => setPgs(Array.isArray(d) ? d : [])).catch(() => {})
    }, [])

    const fetchAndAnalyze = async () => {
        if (!selectedPg && !manualReview.trim()) { alert('PG select karo ya review likho!'); return }
        setLoading(true); setResult(null)

        try {
            let reviewText = manualReview
            if (selectedPg) {
                const data = await api.get('/review/pg/' + selectedPg).catch(() => [])
                if (Array.isArray(data) && data.length > 0) {
                    reviewText = data.map(r => `Rating: ${r.rating}/5 — "${r.comment}"`).join('\n')
                } else {
                    reviewText = 'Is PG ke liye koi review nahi hai abhi.'
                }
            }

            const systemPrompt = `Tum ek sentiment analysis expert ho. Reviews analyze karo aur JSON return karo:
{
  "overallSentiment": "VERY_POSITIVE/POSITIVE/NEUTRAL/NEGATIVE/VERY_NEGATIVE",
  "sentimentScore": 0-100,
  "positivePoints": ["point1", "point2"],
  "negativePoints": ["point1", "point2"],
  "summary": "2-3 line overall analysis",
  "recommendationForAdmin": "Admin ke liye kya improve karna chahiye",
  "wouldRecommend": true
}
Sirf valid JSON return karo. No markdown, no backticks, no extra text.`

            const response = await callClaude(systemPrompt, `Reviews:\n${reviewText}`)
            const cleaned = response.replace(/```json|```/g, '').trim()
            setResult(JSON.parse(cleaned))
        } catch(e) { alert('Analysis failed: ' + e.message) }
        finally { setLoading(false) }
    }

    const sentimentGrad = {
        VERY_POSITIVE: 'linear-gradient(135deg,#059669,#10B981)',
        POSITIVE: 'linear-gradient(135deg,#10B981,#34D399)',
        NEUTRAL: 'linear-gradient(135deg,#6B7280,#9CA3AF)',
        NEGATIVE: 'linear-gradient(135deg,#F59E0B,#EF4444)',
        VERY_NEGATIVE: 'linear-gradient(135deg,#DC2626,#7C3AED)',
    }

    return (
        <div className="card" style={{ padding: '1.75rem' }}>
            <h2 style={{ fontSize: '1.1rem', color: 'var(--deep)', fontWeight: 700, marginBottom: '0.4rem' }}>⭐ Review Sentiment Analyzer</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>AI reviews ka sentiment detect karega — positive, negative ya neutral!</p>

            <div className="form-group">
                <label className="form-label">🏠 PG Select Karo (Optional)</label>
                <select className="form-select" value={selectedPg} onChange={e => { setSelectedPg(e.target.value); setManualReview('') }}>
                    <option value="">-- Manual review likho --</option>
                    {pgs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
            </div>

            {!selectedPg && (
                <div className="form-group">
                    <label className="form-label">✍️ Review Manually Likho</label>
                    <textarea className="form-input" rows={4} placeholder="Yahan review paste karo ya likho..." value={manualReview} onChange={e => setManualReview(e.target.value)} style={{ resize: 'vertical' }} />
                </div>
            )}

            <button className="btn btn-primary" onClick={fetchAndAnalyze} disabled={loading} style={{ width: '100%', justifyContent: 'center', background: 'linear-gradient(135deg,#F59E0B,#7C3AED)' }}>
                {loading ? <><span className="spinner" style={{ width: 16, height: 16, borderTopColor: 'white', borderColor: 'rgba(255,255,255,0.3)' }} /> Analyzing...</> : '🔍 Sentiment Analyze Karo'}
            </button>

            {result && (
                <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div style={{ background: sentimentGrad[result.overallSentiment] || sentimentGrad.NEUTRAL, borderRadius: 12, padding: '1.25rem', color: 'white', textAlign: 'center' }}>
                        <div style={{ fontSize: '2.5rem', fontWeight: 800 }}>{result.sentimentScore}/100</div>
                        <div style={{ fontSize: '1rem', fontWeight: 700, marginTop: 4 }}>{result.overallSentiment?.replace('_', ' ')}</div>
                        <div style={{ fontSize: '0.8rem', opacity: 0.9, marginTop: 4 }}>{result.wouldRecommend ? '✅ Recommended' : '❌ Not Recommended'}</div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: 10, padding: '1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#059669', marginBottom: 8 }}>✅ POSITIVE POINTS</div>
                            {result.positivePoints?.map((p, i) => <div key={i} style={{ fontSize: '0.82rem', color: 'var(--deep)', marginBottom: 4 }}>• {p}</div>)}
                        </div>
                        <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 10, padding: '1rem' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#DC2626', marginBottom: 8 }}>❌ NEGATIVE POINTS</div>
                            {result.negativePoints?.map((p, i) => <div key={i} style={{ fontSize: '0.82rem', color: 'var(--deep)', marginBottom: 4 }}>• {p}</div>)}
                        </div>
                    </div>
                    <div style={{ background: '#F3F0FF', border: '1px solid #DDD6FE', borderRadius: 10, padding: '1rem' }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--purple)', marginBottom: 6 }}>📋 SUMMARY</div>
                        <p style={{ fontSize: '0.875rem', color: 'var(--deep)' }}>{result.summary}</p>
                    </div>
                    <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 10, padding: '1rem' }}>
                        <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#D97706', marginBottom: 6 }}>💡 ADMIN RECOMMENDATION</div>
                        <p style={{ fontSize: '0.875rem', color: 'var(--deep)' }}>{result.recommendationForAdmin}</p>
                    </div>
                </div>
            )}
        </div>
    )
}
