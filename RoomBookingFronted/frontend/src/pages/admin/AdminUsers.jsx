import { useState, useEffect } from 'react'
import { usersApi } from '../../services/api'
import toast from 'react-hot-toast'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [formData, setFormData] = useState({ fullName: '', email: '', role: 'WAITER' })

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = () => {
    setLoading(true)
    usersApi.list().then((data) => {
      const allUsers = Array.isArray(data) ? data : data.content || data.users || []
      setUsers(allUsers.filter(u => u.role !== 'ADMIN' && u.role !== 'USER'))
    }).catch(() => toast.error('Failed to load users')).finally(() => setLoading(false))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingUser) {
        await usersApi.update(editingUser.id, formData)
        toast.success('User updated')
      } else {
        await usersApi.create({ ...formData, requiresPasswordChange: true })
        toast.success('User created with default password: welcome@123')
      }
      setShowModal(false)
      setEditingUser(null)
      setFormData({ fullName: '', email: '', role: 'WAITER' })
      loadUsers()
    } catch (err) {
      toast.error(err.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return
    try {
      await usersApi.delete(id)
      toast.success('User deleted')
      loadUsers()
    } catch (err) {
      toast.error('Delete failed')
    }
  }

  return (
    <div className="container page-pad">
      <div className="header-flex">
        <div>
          <h1 className="section-title">Staff Management</h1>
          <p className="section-subtitle">Manage Managers, Waiters, and Cashiers</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditingUser(null); setFormData({ fullName: '', email: '', role: 'WAITER' }); setShowModal(true); }}>
          + Add Staff
        </button>
      </div>

      {loading ? <p className="muted">Loading…</p> : users.length === 0 ? <p className="muted">No staff found.</p> : (
        <div className="table-wrap card">
          <table className="admin-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.fullName || u.name}</td>
                  <td>{u.email}</td>
                  <td><span className={`role-badge ${u.role}`}>{u.role}</span></td>
                  <td>{u.requiresPasswordChange ? '🔄 Change Required' : '✅ Active'}</td>
                  <td>
                    <button className="btn-icon" onClick={() => { setEditingUser(u); setFormData({ fullName: u.fullName || u.name, email: u.email, role: u.role }); setShowModal(true); }}>✏️</button>
                    <button className="btn-icon" onClick={() => handleDelete(u.id)}>🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay">
          <div className="card modal-content">
            <h3>{editingUser ? 'Edit Staff' : 'Add New Staff'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" required value={formData.fullName} onChange={e => setFormData({ ...formData, fullName: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input type="email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                  <option value="MANAGER">MANAGER</option>
                  <option value="WAITER">WAITER</option>
                  <option value="CASHIER">CASHIER</option>
                </select>
              </div>
              {!editingUser && <p className="info-text">Default password: <b>welcome@123</b></p>}
              <div className="form-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Staff</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .header-flex { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; }
        .page-pad { padding-top: 2rem; padding-bottom: 3rem; }
        .table-wrap { overflow-x: auto; padding: 1rem; }
        .admin-table th, .admin-table td { padding: 1rem; text-align: left; border-bottom: 1px solid rgba(0,0,0,0.05); }
        .admin-table th { color: var(--color-gold); font-weight: 500; font-size: 0.9rem; text-transform: uppercase; }
        
        .role-badge { padding: 0.25rem 0.6rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600; }
        .role-badge.MANAGER { background: rgba(212, 175, 55, 0.2); color: var(--color-gold); }
        .role-badge.WAITER { background: rgba(76, 175, 80, 0.2); color: #4CAF50; }
        .role-badge.CASHIER { background: rgba(33, 150, 243, 0.2); color: #2196F3; }

        .btn-icon { background: none; border: none; cursor: pointer; font-size: 1.2rem; margin-right: 0.5rem; transition: opacity 0.2s; }
        .btn-icon:hover { opacity: 0.7; }

        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
        .modal-content { width: 100%; max-width: 400px; padding: 2rem; border: 1px solid var(--color-gold); }
        .modal-content h3 { margin-bottom: 1.5rem; color: var(--color-gold); }
        .form-group { margin-bottom: 1rem; }
        .form-group label { display: block; margin-bottom: 0.5rem; color: var(--color-text-muted); font-size: 0.9rem; }
        .form-group input, .form-group select { width: 100%; padding: 0.75rem; background: var(--color-surface-alt); border: 1px solid rgba(0,0,0,0.1); border-radius: 4px; color: var(--color-text); }
        .info-text { font-size: 0.85rem; color: var(--color-gold); margin: 1rem 0; opacity: 0.8; }
        .form-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2rem; }
      `}</style>
    </div>
  )
}
