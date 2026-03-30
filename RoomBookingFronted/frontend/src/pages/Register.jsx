import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' })
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.fullName?.trim() || !form.email?.trim() || !form.password) {
      toast.error('Please fill all fields')
      return
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }
    setLoading(true)
    try {
      await register({ fullName: form.fullName.trim(), email: form.email.trim(), password: form.password })
      toast.success('Account created!')
      navigate('/')
    } catch (err) {
      toast.error(err.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <img src="/images/logo.jpeg" alt="Allegra Hotel" className="auth-logo" />
        <h1>Create Account</h1>
        <p className="auth-sub">Join Allegra Hotel</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input name="fullName" value={form.fullName} onChange={handleChange} placeholder="John Doe" />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="••••••••" />
          </div>
          <div className="form-group">
            <label>Confirm Password</label>
            <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="••••••••" />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Creating…' : 'Register'}
          </button>
        </form>
        <p className="auth-footer">Already have an account? <Link to="/login">Sign In</Link></p>
      </div>
      <style>{`
        .auth-page { min-height: 70vh; display: flex; align-items: center; justify-content: center; padding: 2rem; }
        .auth-card { max-width: 400px; width: 100%; padding: 2.5rem; text-align: center; }
        .auth-logo { width: 80px; height: 80px; border-radius: 12px; margin: 0 auto 1.5rem auto; display: block; object-fit: cover; box-shadow: 0 4px 20px rgba(0,0,0,0.3); }
        .auth-card h1 { font-family: var(--font-display); color: var(--color-gold); margin-bottom: 0.25rem; }
        .auth-sub { color: var(--color-text-muted); margin-bottom: 2rem; }
        .form-group { text-align: left; }
        .btn-block { width: 100%; margin-top: 0.5rem; }
        .auth-footer { margin-top: 1.5rem; text-align: center; color: var(--color-text-muted); }
      `}</style>
    </div>
  )
}
