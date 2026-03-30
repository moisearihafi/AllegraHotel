import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useTheme } from '../context/ThemeContext'
import { mockRoomsApi, mockMenuApi } from '../services/mockApi'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState({ rooms: [], menu: [] })
  const [showResults, setShowResults] = useState(false)
  const { user, logout } = useAuth()
  const { totalItems } = useCart()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const searchRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowResults(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (searchQuery.length > 1) {
      handleSearch()
    } else {
      setSearchResults({ rooms: [], menu: [] })
      setShowResults(false)
    }
  }, [searchQuery])

  const handleSearch = async () => {
    try {
      const [rooms, menu] = await Promise.all([
        mockRoomsApi.list(),
        mockMenuApi.all()
      ])

      const filteredRooms = rooms.filter(r =>
        r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.roomType.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 3)

      const filteredMenu = menu.filter(m =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.category.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 3)

      setSearchResults({ rooms: filteredRooms, menu: filteredMenu })
      setShowResults(true)
    } catch (err) {
      console.error(err)
    }
  }

  const handleResultClick = (id, type) => {
    setSearchQuery('')
    setShowResults(false)
    if (type === 'room') {
      navigate(`/rooms`)
    } else {
      navigate(`/restaurant`)
    }
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="logo">
          <img src="/images/logo.jpeg" alt="Allegra Hotel Logo" className="logo-img" />
          Allegra Hotel
        </Link>

        {/* Theme Toggle & Search */}
        <div className="nav-actions">
          <button 
            className="theme-toggle-btn" 
            onClick={toggleTheme}
            aria-label="Toggle theme"
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          <div className="search-container" ref={searchRef}>
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery.length > 1 && setShowResults(true)}
            />
            {showResults && (searchQuery.length > 1) && (
              <div className="search-results">
                {searchResults.rooms.length > 0 && (
                  <div className="result-group">
                    <h6>Rooms</h6>
                    {searchResults.rooms.map(r => (
                      <div key={r.id} className="result-item" onClick={() => handleResultClick(r.id, 'room')}>
                        <span>{r.name}</span>
                        <small>{r.roomType}</small>
                      </div>
                    ))}
                  </div>
                )}
                {searchResults.menu.length > 0 && (
                  <div className="result-group">
                    <h6>Menu</h6>
                    {searchResults.menu.map(m => (
                      <div key={m.id} className="result-item" onClick={() => handleResultClick(m.id, 'food')}>
                        <span>{m.name}</span>
                        <small>{m.category}</small>
                      </div>
                    ))}
                  </div>
                )}
                {searchResults.rooms.length === 0 && searchResults.menu.length === 0 && (
                  <div className="no-results">No results found</div>
                )}
              </div>
            )}
          </div>
        </div>
        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle menu"
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav className={`nav ${open ? 'nav-open' : ''}`}>
          <NavLink to="/" end onClick={() => setOpen(false)}>Home</NavLink>
          <NavLink to="/rooms" onClick={() => setOpen(false)}>Rooms</NavLink>
          <NavLink to="/restaurant" onClick={() => setOpen(false)}>Restaurant</NavLink>
          {user ? (
            <>
              <NavLink to="/my-bookings" onClick={() => setOpen(false)}>My Bookings</NavLink>
              <NavLink to="/cart" onClick={() => setOpen(false)} className="nav-cart">
                Cart {totalItems > 0 && <span className="badge">{totalItems}</span>}
              </NavLink>
              <NavLink to="/my-orders" onClick={() => setOpen(false)}>My Orders</NavLink>
              {user.role === 'ADMIN' && (
                <NavLink to="/admin" onClick={() => setOpen(false)}>Admin</NavLink>
              )}
              {user.role === 'WAITER' && (
                <NavLink to="/waiter" onClick={() => setOpen(false)}>Waiter</NavLink>
              )}
              {user.role === 'MANAGER' && (
                <NavLink to="/manager" onClick={() => setOpen(false)}>Manager</NavLink>
              )}
              {user.role?.toUpperCase() === 'CASHIER' && (
                <NavLink to="/cashier" onClick={() => setOpen(false)}>Cashier</NavLink>
              )}
              <button type="button" className="btn btn-outline btn-sm" onClick={() => { logout(); setOpen(false); }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/cart" onClick={() => setOpen(false)} className="nav-cart">
                Cart {totalItems > 0 && <span className="badge">{totalItems}</span>}
              </NavLink>
              <NavLink to="/login" onClick={() => setOpen(false)}>Login</NavLink>
              <NavLink to="/register" onClick={() => setOpen(false)} className="btn btn-primary btn-sm">
                Register
              </NavLink>
            </>
          )}
        </nav>
      </div>
      <style>{`
        .navbar { background: var(--color-surface); border-bottom: 1px solid rgba(255,255,255,0.06); position: sticky; top: 0; z-index: 100; }
        .navbar-inner { display: flex; align-items: center; justify-content: space-between; padding-top: 0.75rem; padding-bottom: 0.75rem; }
        .logo { font-family: var(--font-display); font-size: 1.5rem; font-weight: 600; color: var(--color-gold); display: flex; align-items: center; gap: 0.75rem; }
        .logo-img { width: 48px; height: 48px; border-radius: 6px; object-fit: cover; }
        .logo-icon { font-size: 1rem; }
        
        .nav-actions { display: flex; align-items: center; gap: 1rem; flex: 1; max-width: 400px; margin: 0 1.5rem; }
        .theme-toggle-btn { background: var(--color-surface-alt); border: 1px solid rgba(0,0,0,0.1); width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; transition: all 0.2s; color: var(--color-text); }
        .theme-toggle-btn:hover { border-color: var(--color-gold); background: rgba(212,175,55,0.1); transform: scale(1.1); }
        
        .search-container { position: relative; flex: 1; }
        .search-container input { width: 100%; padding: 0.5rem 1rem; border-radius: 99px; background: var(--color-surface-alt); border: 1px solid rgba(0,0,0,0.1); color: var(--color-text); font-size: 0.9rem; }
        .search-results { position: absolute; top: 120%; left: 0; right: 0; background: var(--color-surface); border: 1px solid var(--color-gold); border-radius: 8px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.2); z-index: 1000; }
        .result-group h6 { padding: 0.5rem 1rem; margin: 0; background: var(--color-surface-alt); font-size: 0.7rem; text-transform: uppercase; color: var(--color-gold); letter-spacing: 1px; }
        .result-item { padding: 0.75rem 1rem; cursor: pointer; display: flex; flex-direction: column; transition: background 0.2s; color: var(--color-text); }
        .result-item:hover { background: var(--color-surface-alt); }
        .result-item span { font-size: 0.9rem; font-weight: 500; }
        .result-item small { font-size: 0.75rem; color: var(--color-text-muted); }
        .no-results { padding: 1rem; text-align: center; color: var(--color-text-muted); font-size: 0.85rem; background: var(--color-surface); }
        .nav { display: flex; align-items: center; gap: 1.5rem; }
        .nav a { color: var(--color-text-muted); font-weight: 500; transition: color 0.2s; }
        .nav a:hover, .nav a.active { color: var(--color-gold); }
        .nav-cart { position: relative; }
        .badge { background: var(--color-gold); color: #0f1419; font-size: 0.7rem; padding: 0.15rem 0.45rem; border-radius: 999px; margin-left: 0.25rem; }
        .nav-toggle { display: none; flex-direction: column; gap: 5px; background: none; border: none; color: var(--color-text); padding: 0.5rem; }
        .nav-toggle span { width: 22px; height: 2px; background: currentColor; }
        .btn-sm { padding: 0.5rem 1rem; font-size: 0.9rem; }
        @media (max-width: 768px) {
          .nav-toggle { display: flex; }
          .nav { position: absolute; top: 100%; left: 0; right: 0; background: var(--color-surface); flex-direction: column; padding: 1rem; gap: 0.75rem; border-bottom: 1px solid rgba(255,255,255,0.06); display: none; }
          .nav.nav-open { display: flex; }
        }
      `}</style>
    </header>
  )
}
