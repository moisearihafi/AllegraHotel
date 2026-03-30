import { useState, useEffect } from 'react'
import { usersApi } from '../../services/api'
import toast from 'react-hot-toast'

export default function ManagerStaff() {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(false)
    const [showModal, setShowModal] = useState(false)
    const [editingUser, setEditingUser] = useState(null)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: 'WAITER'
    })

    useEffect(() => {
        fetchUsers()
    }, [])

    const fetchUsers = async () => {
        setLoading(true)
        try {
            const allUsers = await usersApi.list()
            // Manager can only see/manage Waiters and Cashiers
            setUsers(allUsers.filter(u => u.role === 'WAITER' || u.role === 'CASHIER'))
        } catch (err) {
            toast.error('Failed to fetch staff')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            if (editingUser) {
                await usersApi.update(editingUser.id, formData)
                toast.success('Staff updated successfully')
            } else {
                await usersApi.create({ ...formData, requiresPasswordChange: true })
                toast.success('Staff created with default password: welcome@123')
            }
            setShowModal(false)
            setEditingUser(null)
            setFormData({ name: '', email: '', role: 'WAITER' })
            fetchUsers()
        } catch (err) {
            toast.error(err.message || 'Action failed')
        }
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this staff member?')) return
        try {
            await usersApi.delete(id)
            toast.success('Staff member deleted')
            fetchUsers()
        } catch (err) {
            toast.error('Failed to delete staff')
        }
    }

    const openEditModal = (user) => {
        setEditingUser(user)
        setFormData({
            name: user.name,
            email: user.email,
            role: user.role
        })
        setShowModal(true)
    }

    return (
        <div className="container page-pad">
            <div className="section-header">
                <div>
                    <h1 className="section-title">Staff Management</h1>
                    <p className="section-subtitle">Manage Waiters and Cashiers</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setEditingUser(null); setFormData({ name: '', email: '', role: 'WAITER' }); setShowModal(true); }}>
                    + Add Staff
                </button>
            </div>

            {loading ? (
                <p>Loading staff...</p>
            ) : (
                <div className="table-wrap">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id}>
                                    <td>{u.name}</td>
                                    <td>{u.email}</td>
                                    <td><span className="role-tag">{u.role}</span></td>
                                    <td>
                                        {u.requiresPasswordChange ?
                                            <span className="status-tag warning">New / Must Change Pass</span> :
                                            <span className="status-tag success">Active</span>
                                        }
                                    </td>
                                    <td>
                                        <button className="btn-link" onClick={() => openEditModal(u)}>Edit</button>
                                        <button className="btn-link danger" onClick={() => handleDelete(u.id)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                            {users.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No staff members found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content card">
                        <div className="modal-header">
                            <h3>{editingUser ? 'Edit Staff Member' : 'Add New Staff Member'}</h3>
                            <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="e.g. John Doe"
                                />
                            </div>
                            <div className="form-group">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    required
                                    value={formData.email}
                                    disabled={!!editingUser}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="email@example.com"
                                />
                            </div>
                            <div className="form-group">
                                <label>Role</label>
                                <select
                                    value={formData.role}
                                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                                >
                                    <option value="WAITER">Waiter</option>
                                    <option value="CASHIER">Cashier</option>
                                </select>
                            </div>
                            {!editingUser && (
                                <p className="info-text">
                                    New staff will use <strong>welcome@123</strong> as their temporary password.
                                </p>
                            )}
                            <div className="modal-footer">
                                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">{editingUser ? 'Update' : 'Create Staff'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
        .page-pad { padding-top: 2rem; padding-bottom: 3rem; }
        .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .role-tag { font-size: 0.75rem; font-weight: 600; background: rgba(212,175,55,0.1); color: var(--color-gold); padding: 0.2rem 0.5rem; border-radius: 4px; }
        .status-tag { font-size: 0.75rem; padding: 0.2rem 0.5rem; border-radius: 4px; }
        .status-tag.warning { background: rgba(255,165,0,0.1); color: orange; }
        .status-tag.success { background: rgba(0,255,0,0.1); color: #4CAF50; }
        .info-text { font-size: 0.85rem; color: var(--color-text-muted); margin: 1rem 0; }
        
        /* Modal Styles */
        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; }
        .modal-content { max-width: 450px; width: 100%; padding: 2rem; position: relative; }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
        .close-btn { background: none; border: none; font-size: 1.5rem; color: var(--color-text-muted); cursor: pointer; }
        .modal-footer { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2rem; }
        
        .table-wrap { overflow-x: auto; background: var(--color-surface); border-radius: 8px; border: 1px solid rgba(0,0,0,0.05); }
        .admin-table { width: 100%; border-collapse: collapse; }
        .admin-table th, .admin-table td { padding: 1rem; text-align: left; border-bottom: 1px solid rgba(0,0,0,0.05); }
        .admin-table th { color: var(--color-gold); font-weight: 500; }
        .btn-link { background: none; border: none; color: var(--color-gold); cursor: pointer; margin-right: 1rem; }
        .btn-link.danger { color: #ff5252; }
      `}</style>
        </div>
    )
}
