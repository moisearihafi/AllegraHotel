import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { roomsApi } from '../../services/api'

export default function AdminRooms() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', roomType: 'STANDARD', pricePerNight: '', description: '', imageUrl: '', floor: '1', roomNumber: '' })

  const load = () => {
    roomsApi.list().then((data) => setRooms(Array.isArray(data) ? data : data.content || data.rooms || [])).catch(() => setRooms([])).finally(() => setLoading(false))
  }
  useEffect(load, [])

  const handleSave = async (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      pricePerNight: Number(form.pricePerNight),
      floor: Number(form.floor),
      roomNumber: Number(form.roomNumber)
    }
    try {
      if (editing) {
        await roomsApi.update(editing.id, payload)
        toast.success('Room updated')
      } else {
        await roomsApi.create(payload)
        toast.success('Room added')
      }
      setEditing(null)
      setForm({ name: '', roomType: 'STANDARD', pricePerNight: '', description: '', imageUrl: '', floor: '1', roomNumber: '' })
      load()
    } catch (err) {
      toast.error(err.message || 'Failed')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this room?')) return
    try {
      await roomsApi.delete(id)
      toast.success('Deleted')
      load()
    } catch (err) {
      toast.error(err.message || 'Delete failed')
    }
  }

  return (
    <div className="container page-pad">
      <h1 className="section-title">Manage Rooms</h1>
      <form onSubmit={handleSave} className="card form-card">
        <h3>{editing ? 'Edit Room' : 'Add Room'}</h3>
        <div className="form-group">
          <label>Name</label>
          <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. Deluxe Suite" required />
        </div>
        <div className="form-group">
          <label>Type</label>
          <select value={form.roomType} onChange={(e) => setForm((f) => ({ ...f, roomType: e.target.value }))}>
            <option value="STANDARD">Standard</option>
            <option value="DELUXE">Deluxe</option>
            <option value="SUITE">Suite</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Floor</label>
            <select value={form.floor} onChange={(e) => setForm((f) => ({ ...f, floor: e.target.value }))}>
              <option value="1">Floor 1</option>
              <option value="2">Floor 2</option>
            </select>
          </div>
          <div className="form-group" style={{ flex: 1 }}>
            <label>Room Number</label>
            <input type="number" value={form.roomNumber} onChange={(e) => setForm((f) => ({ ...f, roomNumber: e.target.value }))} placeholder="e.g. 101" required />
          </div>
        </div>
        <div className="form-group">
          <label>Price per night</label>
          <input type="number" value={form.pricePerNight} onChange={(e) => setForm((f) => ({ ...f, pricePerNight: e.target.value }))} required />
        </div>
        <div className="form-group">
          <label>Description</label>
          <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} rows={3} />
        </div>
        <div className="form-group">
          <label>Image URL</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              style={{ flex: 1 }}
              value={form.imageUrl} 
              onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))} 
              placeholder="https://... or /rooms/..." 
            />
            {form.imageUrl && (
              <button 
                type="button" 
                className="btn btn-outline" 
                style={{ height: '40px', padding: '0 0.75rem', fontSize: '0.8rem' }}
                onClick={() => setForm(f => ({ ...f, imageUrl: '' }))}
              >
                Clear
              </button>
            )}
          </div>
          {form.imageUrl && (
            <div style={{ marginTop: '10px' }}>
              <p style={{ fontSize: '0.75rem', marginBottom: '4px', color: 'var(--color-gold)' }}>Preview:</p>
              <div 
                className="room-thumb-preview" 
                style={{ 
                  backgroundImage: `url(${form.imageUrl})`,
                  width: '100%',
                  height: '150px',
                  borderRadius: '8px',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  border: '1px solid rgba(0,0,0,0.1)'
                }} 
              />
            </div>
          )}
        </div>
        <button type="submit" className="btn btn-primary">Save</button>
        {editing && <button type="button" className="btn btn-outline" style={{ marginLeft: '0.5rem' }} onClick={() => { setEditing(null); setForm({ name: '', roomType: 'STANDARD', pricePerNight: '', description: '', imageUrl: '', floor: '1', roomNumber: '' }); }}>Cancel</button>}
      </form>
      {loading ? <p className="muted">Loading…</p> : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Type</th>
                <th>Floor</th>
                <th>No.</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id}>
                  <td>
                    <div className="room-thumb-mini" style={{ backgroundImage: `url(${r.imageUrl || r.image || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=100&q=80'})` }} />
                  </td>
                  <td><span className="room-name-cell">{r.name}</span></td>
                  <td><span className="tag-mini">{r.roomType || r.type}</span></td>
                  <td>{r.floor ?? '-'}</td>
                  <td>{r.roomNumber ?? '-'}</td>
                  <td>{r.pricePerNight ?? r.price} RWF</td>
                  <td>
                    <div className="actions-cell">
                      <button type="button" className="btn-link" onClick={() => {
                        setEditing(r);
                        setForm({
                          name: r.name || '',
                          roomType: r.roomType || r.type || 'SINGLE',
                          pricePerNight: r.pricePerNight ?? r.price ?? '',
                          description: r.description || '',
                          imageUrl: r.imageUrl || r.image || '',
                          floor: String(r.floor || '1'),
                          roomNumber: String(r.roomNumber || '')
                        });
                      }}>Edit</button>
                      <button type="button" className="btn-link danger" onClick={() => handleDelete(r.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <style>{`
        .page-pad { padding-top: 2rem; padding-bottom: 3rem; }
        .form-card { padding: 1.5rem; margin-bottom: 2rem; max-width: 500px; background: var(--color-surface); border: 1px solid rgba(0,0,0,0.05); }
        .form-group label { color: var(--color-gold); font-weight: 500; }
        .form-group input, .form-group select, .form-group textarea { background: var(--color-bg); color: var(--color-text); border: 1px solid rgba(0,0,0,0.1); }
        
        .table-wrap { overflow-x: auto; background: var(--color-surface); border-radius: 12px; padding: 1rem; border: 1px solid rgba(0,0,0,0.05); }
        .admin-table { width: 100%; border-collapse: collapse; }
        .admin-table th, .admin-table td { padding: 1rem; text-align: left; border-bottom: 1px solid rgba(0,0,0,0.05); color: var(--color-text); }
        .admin-table th { color: var(--color-gold); font-size: 0.85rem; text-transform: uppercase; letter-spacing: 1px; }
        
        .room-thumb-mini { width: 50px; height: 50px; border-radius: 6px; background-size: cover; background-position: center; border: 1px solid rgba(0,0,0,0.1); }
        .room-name-cell { font-weight: 600; }
        .tag-mini { font-size: 0.7rem; background: rgba(201, 169, 98, 0.1); color: var(--color-gold); padding: 0.2rem 0.5rem; border-radius: 4px; font-weight: 600; }
        
        .actions-cell { display: flex; gap: 0.5rem; }
        .btn-link { background: none; border: none; color: var(--color-gold); font-weight: 500; cursor: pointer; }
        .btn-link.danger { color: var(--color-error); }
      `}</style>
    </div>
  )
}
