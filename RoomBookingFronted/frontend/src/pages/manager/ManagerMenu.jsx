import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { menuApi } from '../../services/api'

const CATEGORIES = ['Breakfast', 'Lunch', 'Dinner', 'Drinks']

export default function ManagerMenu() {
    const [items, setItems] = useState([])
    const [loading, setLoading] = useState(true)
    const [editing, setEditing] = useState(null)
    const [form, setForm] = useState({ name: '', category: 'Breakfast', price: '', description: '', imageUrl: '' })

    const load = () => {
        setLoading(true)
        menuApi.all()
            .then((data) => setItems(Array.isArray(data) ? data : data.items || data.menu || []))
            .catch(() => setItems([]))
            .finally(() => setLoading(false))
    }

    useEffect(load, [])

    const handleSave = async (e) => {
        e.preventDefault()
        const payload = { ...form, price: Number(form.price) }
        try {
            if (editing) {
                await menuApi.update(editing.id, payload)
                toast.success('Menu item updated')
            } else {
                await menuApi.create(payload)
                toast.success('New menu item added')
            }
            setEditing(null)
            setForm({ name: '', category: 'Breakfast', price: '', description: '', imageUrl: '' })
            load()
        } catch (err) {
            toast.error(err.message || 'Failed to save item')
        }
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this menu item?')) return
        try {
            await menuApi.delete(id)
            toast.success('Menu item deleted')
            load()
        } catch (err) {
            toast.error(err.message || 'Delete failed')
        }
    }

    const startEdit = (item) => {
        setEditing(item)
        setForm({
            name: item.name || '',
            category: item.category || 'Breakfast',
            price: item.price ?? '',
            description: item.description || '',
            imageUrl: item.imageUrl || item.image || ''
        })
    }

    return (
        <div className="container page-pad">
            <h1 className="section-title">Menu Management</h1>
            <p className="section-subtitle">Add, update or remove items from the hotel menu</p>

            <div className="menu-mgmt-grid">
                <div className="menu-form-column">
                    <form onSubmit={handleSave} className="card form-card sticky-form">
                        <h3>{editing ? 'Edit Menu Item' : 'Add New Item'}</h3>
                        <div className="form-group">
                            <label>Name</label>
                            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required placeholder="e.g. Grilled Salmon" />
                        </div>
                        <div className="form-group">
                            <label>Category</label>
                            <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Price (RWF)</label>
                            <input type="number" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} required placeholder="0" />
                        </div>
                        <div className="form-group">
                            <label>Description</label>
                            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} placeholder="Briefly describe the dish..." />
                        </div>
                        <div className="form-group">
                            <label>Image URL</label>
                            <input value={form.imageUrl} onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))} placeholder="https://images.unsplash.com/..." />
                        </div>
                        <div className="btn-group">
                            <button type="submit" className="btn btn-primary">{editing ? 'Update Item' : 'Add Item'}</button>
                            {editing && (
                                <button type="button" className="btn btn-outline" onClick={() => { setEditing(null); setForm({ name: '', category: 'Breakfast', price: '', description: '', imageUrl: '' }); }}>
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="menu-list-column">
                    {loading ? <p className="muted">Loading menu...</p> : (
                        <div className="table-wrap">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Item</th>
                                        <th>Category</th>
                                        <th>Price</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {items.map((item) => (
                                        <tr key={item.id}>
                                            <td>
                                                <div className="menu-item-cell">
                                                    {item.imageUrl && <img src={item.imageUrl} alt="" className="item-thumb" />}
                                                    <span>{item.name}</span>
                                                </div>
                                            </td>
                                            <td><span className="cat-tag">{item.category}</span></td>
                                            <td><strong>{item.price} RWF</strong></td>
                                            <td>
                                                <button type="button" className="btn-link" onClick={() => startEdit(item)}>Edit</button>
                                                <button type="button" className="btn-link danger" onClick={() => handleDelete(item.id)}>Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
        .page-pad { padding-top: 2rem; padding-bottom: 3rem; }
        .menu-mgmt-grid { display: grid; grid-template-columns: 350px 1fr; gap: 2rem; margin-top: 2rem; }
        .sticky-form { position: sticky; top: 100px; padding: 1.5rem; }
        .menu-item-cell { display: flex; align-items: center; gap: 0.75rem; }
        .item-thumb { width: 40px; height: 40px; border-radius: 4px; object-fit: cover; background: var(--color-surface-alt); }
        .cat-tag { font-size: 0.75rem; background: var(--color-surface-alt); padding: 0.2rem 0.5rem; border-radius: 4px; color: var(--color-text-muted); border: 1px solid rgba(0,0,0,0.05); }
        .btn-group { display: flex; gap: 1rem; margin-top: 1rem; }
        .btn-group button { flex: 1; }
        
        .table-wrap { background: var(--color-surface); border-radius: 12px; overflow: hidden; border: 1px solid rgba(0,0,0,0.05); }
        .admin-table { width: 100%; border-collapse: collapse; }
        .admin-table th, .admin-table td { padding: 1rem; text-align: left; border-bottom: 1px solid rgba(0,0,0,0.05); }
        .admin-table th { color: var(--color-gold); font-size: 0.85rem; text-transform: uppercase; letter-spacing: 1px; }
        .btn-link { background: none; border: none; color: var(--color-gold); cursor: pointer; margin-right: 1rem; font-weight: 500; }
        .btn-link.danger { color: #ff5252; }
        
        @media (max-width: 992px) {
          .menu-mgmt-grid { grid-template-columns: 1fr; }
          .sticky-form { position: static; }
        }
      `}</style>
        </div>
    )
}
