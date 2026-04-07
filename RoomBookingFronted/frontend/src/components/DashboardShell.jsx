import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/admin', roles: ['ADMIN'], icon: '🏠' },
  { label: 'Dashboard', path: '/manager', roles: ['MANAGER'], icon: '🏠' },
  { label: 'Staff Management', path: '/admin/users', roles: ['ADMIN'], icon: '👥' },
  { label: 'Staff Management', path: '/manager/staff', roles: ['MANAGER'], icon: '👥' },
  { label: 'Room Inventory', path: '/admin/rooms', roles: ['ADMIN', 'MANAGER'], icon: '🏨' },
  { label: 'Menu Management', path: '/admin/menu', roles: ['ADMIN'], icon: '🍽️' },
  { label: 'Menu Management', path: '/manager/menu', roles: ['MANAGER'], icon: '🍽️' },
  { label: 'Reservations', path: '/admin/bookings', roles: ['ADMIN', 'MANAGER'], icon: '📅' },
  { label: 'Order Tracking', path: '/admin/orders', roles: ['ADMIN', 'MANAGER'], icon: '📦' },
  { label: 'Activity Reports', path: '/manager/activity', roles: ['ADMIN', 'MANAGER'], icon: '📊' },
  { label: 'Transaction Hub', path: '/manager/transactions', roles: ['ADMIN', 'MANAGER'], icon: '💰' },
  { label: 'Waiter Hub', path: '/waiter', roles: ['WAITER'], icon: '🤵' },
  { label: 'Active Services', path: '/waiter/services', roles: ['WAITER'], icon: '🛎️' },
  { label: 'Place Order', path: '/waiter/order', roles: ['WAITER'], icon: '📝' },
  { label: 'Hotel Menu', path: '/waiter/menu', roles: ['WAITER'], icon: '📖' },
  { label: 'Cashier Desk', path: '/cashier', roles: ['CASHIER'], icon: '🏧' },
];

export default function DashboardShell({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredNav = NAV_ITEMS.filter(item => item.roles.includes(user?.role));

  return (
    <div className={`dashboard-shell ${isSidebarOpen ? 'sidebar-open' : 'sidebar-collapsed'}`}>
      {/* Sidebar Overlay for Mobile */}
      <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />

      {/* Sidebar */}
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <Link to="/">
            <span className="brand-logo">A</span>
            <span className="brand-text">Allegra</span>
          </Link>
          <button className="sidebar-toggle" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
            {isSidebarOpen ? '❮' : '❯'}
          </button>
        </div>

        <nav className="sidebar-nav">
          {filteredNav.map((item, idx) => (
            <Link
              key={idx}
              to={item.path}
              className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="user-avatar">{user?.name?.charAt(0) || 'U'}</div>
            <div className="user-info">
              <p className="user-name">{user?.name}</p>
              <p className="user-role">{user?.role}</p>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <span>🚪</span>
            <span className="logout-label">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        <header className="dashboard-header">
           <button className="mobile-menu-btn" onClick={() => setIsSidebarOpen(true)}>☰</button>
           <div className="header-breadcrumbs">
              <span className="breadcrumb-path">Management</span>
              <span className="breadcrumb-sep">/</span>
              <span className="breadcrumb-current">{filteredNav.find(n => n.path === location.pathname)?.label || 'Overview'}</span>
           </div>
           <div className="header-actions">
              <Link to="/" className="btn-sm btn-outline" style={{ textDecoration: 'none', padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>View Site</Link>
           </div>
        </header>
        <div className="dashboard-content">
          {children}
        </div>
      </main>

      <style>{`
        .dashboard-shell { display: flex; min-height: 100vh; background: var(--color-bg); }
        
        .dashboard-sidebar {
          width: 260px;
          background: var(--color-surface);
          border-right: 1px solid rgba(255,255,255,0.05);
          display: flex;
          flex-direction: column;
          position: fixed;
          top: 0;
          bottom: 0;
          left: 0;
          z-index: 1000;
          transition: width 0.3s ease, transform 0.3s ease;
          backdrop-filter: blur(10px);
        }

        .sidebar-collapsed .dashboard-sidebar { width: 80px; }
        .sidebar-collapsed .nav-label, .sidebar-collapsed .brand-text, .sidebar-collapsed .user-info, .sidebar-collapsed .logout-label { 
           display: none; 
        }

        .sidebar-brand {
          padding: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }
        .brand-logo { 
          background: var(--color-gold); 
          color: #000; 
          width: 32px; 
          height: 32px; 
          display: inline-flex; 
          align-items: center; 
          justify-content: center; 
          border-radius: 8px; 
          font-weight: 800; 
          margin-right: 0.75rem;
        }
        .brand-text { font-family: var(--font-display); font-size: 1.4rem; color: var(--color-gold); font-weight: 600; }
        .sidebar-toggle { background: none; border: none; color: var(--color-text-muted); cursor: pointer; padding: 0.5rem; }

        .sidebar-nav { flex: 1; padding: 1.5rem 0.75rem; display: flex; flex-direction: column; gap: 0.5rem; }
        .nav-link { 
          display: flex; 
          align-items: center; 
          padding: 0.85rem 1rem; 
          border-radius: var(--radius-sm); 
          color: var(--color-text-muted); 
          transition: all 0.2s; 
          text-decoration: none;
        }
        .nav-link:hover { background: rgba(255,255,255,0.03); color: var(--color-text); }
        .nav-link.active { background: rgba(201, 169, 98, 0.1); color: var(--color-gold); font-weight: 600; }
        .nav-icon { margin-right: 1rem; font-size: 1.2rem; min-width: 24px; text-align: center; }

        .sidebar-footer { padding: 1.5rem; border-top: 1px solid rgba(255,255,255,0.05); }
        .user-profile { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem; }
        .user-avatar { width: 40px; height: 40px; background: var(--color-surface-alt); border-radius: 50%; display: flex; align-items: center; justify-content: center; color: var(--color-gold); font-weight: 600; border: 1px solid var(--color-gold); }
        .user-name { font-weight: 600; font-size: 0.9rem; margin: 0; }
        .user-role { font-size: 0.75rem; color: var(--color-text-muted); margin: 0; }
        
        .logout-btn { 
          width: 100%; 
          padding: 0.75rem; 
          background: rgba(239, 68, 68, 0.05); 
          border: 1px solid rgba(239, 68, 68, 0.1); 
          color: #ef4444; 
          border-radius: var(--radius-sm); 
          display: flex; 
          align-items: center; 
          gap: 0.75rem; 
          transition: all 0.2s;
        }
        .logout-btn:hover { background: rgba(239, 68, 68, 0.1); }

        .dashboard-main { flex: 1; margin-left: 260px; transition: margin-left 0.3s ease; }
        .sidebar-collapsed .dashboard-main { margin-left: 80px; }

        .dashboard-header { 
          height: 64px; 
          background: var(--color-surface); 
          display: flex; 
          align-items: center; 
          justify-content: space-between; 
          padding: 0 2rem; 
          border-bottom: 1px solid rgba(255,255,255,0.05); 
          position: sticky; 
          top: 0; 
          z-index: 900;
          backdrop-filter: blur(10px);
        }
        .mobile-menu-btn { display: none; background: none; border: none; font-size: 1.5rem; color: var(--color-text); }
        .header-breadcrumbs { display: flex; align-items: center; gap: 0.5rem; font-size: 0.9rem; }
        .breadcrumb-path { color: var(--color-text-muted); }
        .breadcrumb-sep { color: var(--color-text-muted); opacity: 0.5; }
        .breadcrumb-current { color: var(--color-gold); font-weight: 600; }

        .dashboard-content { padding: 2rem; max-width: 1400px; margin: 0 auto; animation: fadeIn 0.4s ease-out; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }

        @media (max-width: 1024px) {
          .dashboard-sidebar { transform: translateX(-100%); width: 260px; }
          .sidebar-open .dashboard-sidebar { transform: translateX(0); }
          .dashboard-main { margin-left: 0 !important; }
          .mobile-menu-btn { display: block; margin-right: 1.5rem; }
          .sidebar-overlay { 
             display: none; 
             position: fixed; 
             top: 0; left: 0; right: 0; bottom: 0; 
             background: rgba(0,0,0,0.8); 
             z-index: 999; 
          }
          .sidebar-open .sidebar-overlay { display: block; }
        }
      `}</style>
    </div>
  );
}
