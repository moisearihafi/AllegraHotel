import { useState } from 'react'
import { authApi } from '../services/api'
import toast from 'react-hot-toast'

export default function ChangePassword({ onComplete }) {
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (newPassword !== confirmPassword) {
            return toast.error('Passwords do not match')
        }
        if (newPassword.length < 6) {
            return toast.error('Password must be at least 6 characters')
        }

        setLoading(true)
        try {
            await authApi.changePassword(currentPassword, newPassword)
            toast.success('Password updated successfully!')
            onComplete()
        } catch (err) {
            toast.error(err.message || 'Failed to update password')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card card">
                <h1>Update Password</h1>
                <p className="auth-sub">For security, please change your default password.</p>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Current Password</label>
                        <input
                            type="password"
                            required
                            value={currentPassword}
                            onChange={e => setCurrentPassword(e.target.value)}
                            placeholder="••••••••"
                        />
                    </div>
                    <div className="form-group">
                        <label>New Password</label>
                        <input
                            type="password"
                            required
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                            placeholder="••••••••"
                        />
                    </div>
                    <div className="form-group">
                        <label>Confirm New Password</label>
                        <input
                            type="password"
                            required
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                        />
                    </div>
                    <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                        {loading ? 'Updating…' : 'Update & Continue'}
                    </button>
                </form>
            </div>
            <style>{`
        .auth-page { min-height: 70vh; display: flex; align-items: center; justify-content: center; padding: 2rem; }
        .auth-card { max-width: 400px; width: 100%; padding: 2rem; border: 1px solid var(--color-gold); }
        .auth-card h1 { font-family: var(--font-display); color: var(--color-gold); margin-bottom: 0.5rem; }
        .auth-sub { color: var(--color-text-muted); margin-bottom: 1.5rem; }
        .btn-block { width: 100%; margin-top: 1rem; }
      `}</style>
        </div>
    )
}
