import { useState } from 'react'
import { api } from '../api'

export default function ForgotPassword({ navigate }) {
    const [step, setStep] = useState(1)
    const [email, setEmail] = useState('')
    const [otp, setOtp] = useState('')
    const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [showOld, setShowOld] = useState(false)
    const [showNew, setShowNew] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)
    const [resendTimer, setResendTimer] = useState(0)

    const startTimer = () => {
        setResendTimer(30)
        const interval = setInterval(() => {
            setResendTimer(prev => {
                if (prev <= 1) { clearInterval(interval); return 0 }
                return prev - 1
            })
        }, 1000)
    }

    const handleSendOtp = async (e) => {
        e.preventDefault()
        setError(''); setLoading(true)
        try {
            await api.post(`/auth/send-otp?email=${encodeURIComponent(email)}`)
            setStep(2)
            startTimer()
        } catch (err) {
            setError(err.message || 'No account found with this email.')
        } finally { setLoading(false) }
    }

    const handleVerifyOtp = async (e) => {
        e.preventDefault()
        setError('')
        if (otp.length !== 6) { setError('Please enter the 6-digit OTP.'); return }
        setStep(3)
    }

    const handleResetPassword = async (e) => {
        e.preventDefault()
        setError('')

        // ✅ Old aur New password same hone par frontend pe hi rok do
        if (form.oldPassword && form.oldPassword === form.newPassword) {
            setError('New password cannot be the same as your old password. Please choose a different password.')
            return
        }
        if (form.newPassword.length < 6) { setError('Password must be at least 6 characters.'); return }
        if (form.newPassword !== form.confirmPassword) { setError('Passwords do not match.'); return }

        setLoading(true)
        try {
            await api.post('/auth/reset-password', {
                email,
                otp,
                oldPassword: form.oldPassword,
                newPassword: form.newPassword,
                confirmPassword: form.confirmPassword
            })
            setStep(4)
        } catch (err) {
            setError(err.message || 'Something went wrong.')
            if (err.message?.includes('OTP')) setStep(2)
        } finally { setLoading(false) }
    }

    const handleResendOtp = async () => {
        if (resendTimer > 0) return
        setError(''); setLoading(true)
        try {
            await api.post(`/auth/send-otp?email=${encodeURIComponent(email)}`)
            startTimer()
            setOtp('')
        } catch (err) {
            setError('Failed to resend OTP.')
        } finally { setLoading(false) }
    }

    const eyeBtn = (show, toggle) => (
        <button type="button" onClick={toggle}
                style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: 'var(--muted)', lineHeight: 1 }}>
            {show ? '🙈' : '👁️'}
        </button>
    )

    const stepLabels = ['Email', 'OTP', 'Password', 'Done']

    // Old aur New same hain toh real-time warning
    const oldNewSame = form.oldPassword && form.newPassword && form.oldPassword === form.newPassword

    return (
        <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem', background: 'var(--warm)' }}>
            <div style={{ width: '100%', maxWidth: '420px' }}>

                {/* Progress bar */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '28px', gap: '0' }}>
                    {[1, 2, 3, 4].map((s, i) => (
                        <div key={s} style={{ display: 'flex', alignItems: 'center' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                                <div style={{
                                    width: '32px', height: '32px', borderRadius: '50%',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '13px', fontWeight: 700, transition: 'all 0.3s',
                                    background: s < step ? 'var(--saffron)' : s === step ? 'var(--saffron)' : 'var(--border)',
                                    color: s <= step ? 'white' : 'var(--muted)'
                                }}>
                                    {s < step ? '✓' : s}
                                </div>
                                <span style={{ fontSize: '10px', color: s <= step ? 'var(--saffron)' : 'var(--muted)', fontWeight: s === step ? 700 : 400 }}>
                                    {stepLabels[i]}
                                </span>
                            </div>
                            {i < 3 && (
                                <div style={{ width: '48px', height: '2px', background: s < step ? 'var(--saffron)' : 'var(--border)', transition: 'all 0.3s', marginBottom: '18px' }} />
                            )}
                        </div>
                    ))}
                </div>

                <div className="card" style={{ padding: '32px', border: '1px solid var(--border)' }}>

                    {/* Header */}
                    <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                        <div style={{ width: '52px', height: '52px', background: 'rgba(232,87,26,0.08)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', margin: '0 auto 14px' }}>
                            {step === 4 ? '✅' : step === 2 ? '📧' : step === 3 ? '🔒' : '🔐'}
                        </div>
                        <h1 style={{ fontSize: '22px', color: 'var(--deep)', marginBottom: '6px' }}>
                            {step === 1 && 'Forgot Password?'}
                            {step === 2 && 'Check Your Email'}
                            {step === 3 && 'Set New Password'}
                            {step === 4 && 'Password Reset!'}
                        </h1>
                        <p style={{ color: 'var(--muted)', fontSize: '13px', lineHeight: 1.6 }}>
                            {step === 1 && 'Enter your registered email. We will send an OTP.'}
                            {step === 2 && <>OTP sent to <strong style={{ color: 'var(--saffron)' }}>{email}</strong><br />Check your inbox (and spam folder).</>}
                            {step === 3 && 'OTP verified! Now set your new password.'}
                            {step === 4 && 'Your password has been reset successfully.'}
                        </p>
                    </div>

                    {error && <div className="alert alert-error">{error}</div>}

                    {/* STEP 1 - Email */}
                    {step === 1 && (
                        <form onSubmit={handleSendOtp}>
                            <div className="form-group">
                                <label className="form-label">Registered Email Address</label>
                                <input type="email" className="form-input" placeholder="you@example.com"
                                       value={email} onChange={e => setEmail(e.target.value)} required autoFocus />
                            </div>
                            <button type="submit" className="btn btn-primary"
                                    style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
                                {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Sending OTP...</> : 'Send OTP →'}
                            </button>
                        </form>
                    )}

                    {/* STEP 2 - OTP */}
                    {step === 2 && (
                        <form onSubmit={handleVerifyOtp}>
                            <div className="form-group">
                                <label className="form-label">Enter 6-Digit OTP</label>
                                <input
                                    className="form-input"
                                    placeholder="- - - - - -"
                                    value={otp}
                                    onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                    required maxLength={6} autoFocus
                                    style={{ textAlign: 'center', fontSize: '22px', fontWeight: 700, letterSpacing: '10px' }}
                                />
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '12px' }}>
                                    <span style={{ color: 'var(--muted)' }}>OTP valid for 10 minutes</span>
                                    <button type="button" onClick={handleResendOtp}
                                            disabled={resendTimer > 0}
                                            style={{ background: 'none', border: 'none', cursor: resendTimer > 0 ? 'not-allowed' : 'pointer', color: resendTimer > 0 ? 'var(--muted)' : 'var(--saffron)', fontWeight: 600, fontSize: '12px', fontFamily: 'DM Sans, sans-serif' }}>
                                        {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
                                    </button>
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary"
                                    style={{ width: '100%', justifyContent: 'center' }} disabled={otp.length !== 6}>
                                Verify OTP →
                            </button>
                            <button type="button" className="btn btn-ghost btn-sm"
                                    style={{ width: '100%', justifyContent: 'center', marginTop: '8px' }}
                                    onClick={() => { setStep(1); setOtp(''); setError('') }}>
                                ← Change Email
                            </button>
                        </form>
                    )}

                    {/* STEP 3 - New Password */}
                    {step === 3 && (
                        <form onSubmit={handleResetPassword}>

                            {/* Old Password field */}
                            <div className="form-group">
                                <label className="form-label">Old Password <span style={{ color: 'var(--muted)', fontWeight: 400 }}>(optional — for verification)</span></label>
                                <div style={{ position: 'relative' }}>
                                    <input type={showOld ? 'text' : 'password'} className="form-input"
                                           placeholder="Enter your current password"
                                           value={form.oldPassword}
                                           onChange={e => setForm({ ...form, oldPassword: e.target.value })}
                                           style={{ paddingRight: '42px' }} />
                                    {eyeBtn(showOld, () => setShowOld(!showOld))}
                                </div>
                            </div>

                            {/* New Password field */}
                            <div className="form-group">
                                <label className="form-label">New Password</label>
                                <div style={{ position: 'relative' }}>
                                    <input type={showNew ? 'text' : 'password'} className="form-input"
                                           placeholder="Min. 6 characters" value={form.newPassword}
                                           onChange={e => setForm({ ...form, newPassword: e.target.value })}
                                           required minLength={6}
                                           style={{
                                               paddingRight: '42px',
                                               borderColor: oldNewSame ? '#DC2626' : undefined
                                           }} autoFocus />
                                    {eyeBtn(showNew, () => setShowNew(!showNew))}
                                </div>

                                {/* ✅ Real-time warning: old aur new same hain */}
                                {oldNewSame && (
                                    <div style={{
                                        marginTop: '8px', padding: '8px 12px',
                                        background: '#fff0f0', border: '1px solid #fca5a5',
                                        borderRadius: '8px', fontSize: '12px', color: '#DC2626',
                                        display: 'flex', alignItems: 'center', gap: '6px'
                                    }}>
                                        ⚠️ New password cannot be same as old password
                                    </div>
                                )}

                                {form.newPassword && !oldNewSame && (
                                    <div style={{ marginTop: '8px' }}>
                                        <div style={{ height: '4px', borderRadius: '4px', background: 'var(--border)', overflow: 'hidden' }}>
                                            <div style={{
                                                height: '100%', borderRadius: '4px', transition: 'all 0.3s',
                                                width: form.newPassword.length < 6 ? '25%' : form.newPassword.length < 10 ? '60%' : '100%',
                                                background: form.newPassword.length < 6 ? '#DC2626' : form.newPassword.length < 10 ? '#F59E0B' : '#059669'
                                            }} />
                                        </div>
                                        <p style={{ fontSize: '11px', marginTop: '4px', color: form.newPassword.length < 6 ? '#DC2626' : form.newPassword.length < 10 ? '#B45309' : '#065F46' }}>
                                            {form.newPassword.length < 6 ? 'Too short' : form.newPassword.length < 10 ? 'Medium strength' : '✓ Strong password'}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Confirm Password */}
                            <div className="form-group">
                                <label className="form-label">Confirm New Password</label>
                                <div style={{ position: 'relative' }}>
                                    <input type={showConfirm ? 'text' : 'password'} className="form-input"
                                           placeholder="Repeat new password" value={form.confirmPassword}
                                           onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
                                           required style={{
                                        paddingRight: '42px',
                                        borderColor: form.confirmPassword && form.confirmPassword !== form.newPassword ? '#DC2626'
                                            : form.confirmPassword && form.confirmPassword === form.newPassword ? '#059669' : undefined
                                    }} />
                                    {eyeBtn(showConfirm, () => setShowConfirm(!showConfirm))}
                                </div>
                                {form.confirmPassword && form.confirmPassword !== form.newPassword && (
                                    <p style={{ fontSize: '11px', color: '#DC2626', marginTop: '4px' }}>Passwords do not match</p>
                                )}
                                {form.confirmPassword && form.confirmPassword === form.newPassword && (
                                    <p style={{ fontSize: '11px', color: '#059669', marginTop: '4px' }}>✓ Passwords match</p>
                                )}
                            </div>

                            <button type="submit" className="btn btn-primary"
                                    style={{ width: '100%', justifyContent: 'center' }}
                                    disabled={loading || oldNewSame}>
                                {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Resetting...</> : '🔒 Reset Password'}
                            </button>
                        </form>
                    )}

                    {/* STEP 4 - Success */}
                    {step === 4 && (
                        <div style={{ textAlign: 'center' }}>
                            <div className="alert alert-success" style={{ marginBottom: '20px' }}>
                                Password reset successfully! Login with your new password.
                            </div>
                            <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}
                                    onClick={() => navigate('login')}>
                                Go to Login →
                            </button>
                        </div>
                    )}

                    {step !== 4 && (
                        <div style={{ textAlign: 'center', marginTop: '18px', fontSize: '13px', color: 'var(--muted)' }}>
                            Remember your password?{' '}
                            <button onClick={() => navigate('login')}
                                    style={{ background: 'none', border: 'none', color: 'var(--saffron)', fontWeight: 600, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontSize: '13px' }}>
                                Sign in
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
