import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import ChangePassword from './ChangePassword'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [needPasswordChange, setNeedPasswordChange] = useState(false)
  const [tempUser, setTempUser] = useState(null)
  const { login, setUser, user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    console.log('Login: checking user state', user?.email, 'requiresPasswordChange:', user?.requiresPasswordChange)
    if (user?.requiresPasswordChange === true || user?.requiresPasswordChange === 'true') {
      console.log('Login: Triggering forced password change view')
      setTempUser(user)
      setNeedPasswordChange(true)
    } else if (user) {
      console.log('Login: User already logged in and no password change required. Redirecting...')
      const role = user.role?.toUpperCase()
      if (role === 'ADMIN') navigate('/admin')
      else if (role === 'MANAGER') navigate('/manager')
      else if (role === 'WAITER') navigate('/waiter')
      else if (role === 'CASHIER') navigate('/cashier')
      else navigate('/')
    }
  }, [user, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password) {
      toast.error('Please enter email and password')
      return
    }
    setLoading(true)
    try {
      const userData = await login(email.trim(), password)
      console.log('Login: API Response received:', userData)

      // Fallback: If they used the default password, force a change even if backend flag is false
      const isDefaultPassword = password === 'welcome@123'
      const forceChange = userData.requiresPasswordChange === true ||
        userData.requiresPasswordChange === 'true' ||
        isDefaultPassword

      if (forceChange) {
        console.log('Login: Forcing password change. Reason:', isDefaultPassword ? 'Default password used' : 'Backend flag true')
        setTempUser({ ...userData, requiresPasswordChange: true })
        setNeedPasswordChange(true)
        return
      }

      toast.success('Welcome back!')
      const role = userData?.role?.toUpperCase()
      console.log('User logged in with role:', role)

      if (role === 'ADMIN') navigate('/admin')
      else if (role === 'MANAGER') navigate('/manager')
      else if (role === 'WAITER') navigate('/waiter')
      else if (role === 'CASHIER') navigate('/cashier')
      else navigate('/')
    } catch (err) {
      console.error('Login error:', err)
      toast.error(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChanged = () => {
    const updatedUser = { ...tempUser, requiresPasswordChange: false }
    setUser(updatedUser)
    setNeedPasswordChange(false)
    toast.success('You can now use the system!')
    const role = updatedUser.role?.toUpperCase()
    if (role === 'ADMIN') navigate('/admin')
    else if (role === 'MANAGER') navigate('/manager')
    else if (role === 'WAITER') navigate('/waiter')
    else if (role === 'CASHIER') navigate('/cashier')
    else navigate('/')
  }

  if (needPasswordChange) {
    return <ChangePassword onComplete={handlePasswordChanged} />
  }

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <img src="/images/logo.jpeg" alt="Allegra Hotel" className="auth-logo" />
        <h1>Sign In</h1>
        <p className="auth-sub">Welcome back to Allegra Hotel</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
        <p className="auth-footer">Don't have an account? <Link to="/register">Register</Link></p>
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
