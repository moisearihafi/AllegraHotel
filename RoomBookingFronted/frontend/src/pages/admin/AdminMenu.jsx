import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { menuApi } from '../../services/api'

export default function AdminMenu() {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  
  const [form, setForm] = useState({ 
    name: '', 
    category: '', 
    price: '', 
    description: '', 
    imageUrl: '' 
  })

  useEffect(() => {
    load()
    fetchCategories()
  }, [])

  const load = async () => {
    try {
      setLoading(true)
      const data = await menuApi.all()
      setItems(Array.isArray(data) ? data : data.items || data.menu || [])
    } catch (err) {
      toast.error('Failed to load menu items')
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const cats = await menuApi.categories()
      setCategories(cats)
      if (cats.length > 0 && !form.category) {
        setForm(f => ({ ...f, category: cats[0] }))
      }
    } catch (err) {
      console.error('Failed to fetch categories')
    }
  }

  const handleEdit = (item) => {
    setEditing(item)
    setForm({
      name: item.name || '',
      category: item.category || categories[0] || '',
      price: item.price ?? '',
      description: item.description || '',
      imageUrl: item.imageUrl || item.image || ''
    })
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const payload = { ...form, price: Number(form.price) }
    try {
      if (editing) {
        await menuApi.update(editing.id, payload)
        toast.success('Item updated successfully')
      } else {
        await menuApi.create(payload)
        toast.success('New item added')
      }
      resetForm()
      load()
      fetchCategories()
    } catch (err) {
      toast.error(err.message || 'Operation failed')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you certain you want to delete this exquisite item?')) return
    try {
      await menuApi.delete(id)
      toast.success('Item removed')
      load()
    } catch (err) {
      toast.error('Deletion failed')
    }
  }

  const resetForm = () => {
    setEditing(null)
    setForm({ name: '', category: categories[0] || '', price: '', description: '', imageUrl: '' })
    setShowForm(false)
  }

  return (
    <div className="admin-menu-page container animate-in">
      <div className="admin-header">
        <div>
          <h1 className="luxury-title">Menu Management</h1>
          <p className="muted">Refine the Allegra Hotel culinary selection</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? 'Close Form' : '+ Add New Item'}
        </button>
      </div>

      <div className="admin-search-wrapper animate-in">
        <div className="luxury-search-box small-search">
          <span className="search-icon">
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </span>
          <input
            type="text"
            placeholder="Search items by name or category..."
            className="luxury-search-input glass-pill"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {showForm && (
        <section className="admin-form-section animate-in">
          <form onSubmit={handleSave} className="luxury-card admin-form">
            <h3 className="gold-text">{editing ? 'Edit Culinary Masterpiece' : 'Add New Selection'}</h3>
            
            <div className="form-grid">
              <div className="form-group">
                <label>Item Name</label>
                <input 
                  value={form.name} 
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} 
                  required 
                  placeholder="e.g. Traditional Nyamacoma"
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <div className="category-input-group">
                  <select 
                    value={form.category} 
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  >
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                    <option value="NEW">+ Create New Category</option>
                  </select>
                  {form.category === 'NEW' && (
                    <input 
                      type="text" 
                      placeholder="Enter category name"
                      className="mt-2"
                      onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
                      autoFocus
                    />
                  )}
                </div>
              </div>

              <div className="form-group">
                <label>Price (RWF)</label>
                <input 
                  type="number" 
                  value={form.price} 
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} 
                  required 
                />
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input 
                    style={{ flex: 1 }}
                    value={form.imageUrl} 
                    onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))} 
                    placeholder="https://... or /images/..." 
                  />
                  {form.imageUrl && (
                    <button 
                      type="button" 
                      className="btn btn-outline" 
                      style={{ height: '44px', padding: '0 0.75rem', fontSize: '0.8rem', marginTop: '0' }}
                      onClick={() => setForm(f => ({ ...f, imageUrl: '' }))}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="form-group full-width">
              <label>Description</label>
              <textarea 
                value={form.description} 
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} 
                rows={3} 
                placeholder="Describe the flavors and ingredients..."
              />
            </div>

            {form.imageUrl && (
              <div className="image-preview-admin animate-in">
                <label className="gold-text" style={{ fontSize: '0.8rem', display: 'block', marginBottom: '0.5rem' }}>Image Preview</label>
                <div className="preview-box-luxury">
                  <img 
                    src={form.imageUrl} 
                    alt="Preview" 
                    onError={(e) => e.target.src = '/images/dishes/special_beef.png'} 
                    style={{ width: '100%', height: '200px', objectFit: 'cover', borderRadius: '12px', border: '1px solid rgba(212,175,55,0.3)' }}
                  />
                </div>
              </div>
            )}

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editing ? 'Save Changes' : 'Create Item'}
              </button>
              <button type="button" className="btn btn-outline" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="admin-table-section luxury-card mt-4">
        {loading ? (
          <div className="loading-container"><div className="pulse"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="luxury-table">
              <thead>
                <tr>
                  <th>Preview</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items
                  .filter(item => 
                    item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                    item.category.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((item) => (
                  <tr key={item.id}>
                    <td className="item-mini-thumb">
                      <img src={item.imageUrl || item.image || '/images/dishes/special_beef.png'} alt="" />
                    </td>
                    <td className="font-semibold">{item.name}</td>
                    <td><span className="badge-category">{item.category}</span></td>
                    <td className="gold-text">RWF {item.price.toLocaleString()}</td>
                    <td className="actions-cell">
                      <button className="btn-icon edit" onClick={() => handleEdit(item)} title="Edit">
                        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button className="btn-icon delete" onClick={() => handleDelete(item.id)} title="Delete">
                        <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        .admin-menu-page { padding-top: 2rem; padding-bottom: 5rem; }
        .admin-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2rem; }
        .admin-search-wrapper { margin-bottom: 2rem; max-width: 500px; }
        .luxury-search-box.small-search { padding: 0.5rem 1rem; }
        .luxury-search-box.small-search input { font-size: 0.9rem; padding: 0.5rem; }
        .luxury-title { font-family: var(--font-display); font-size: 2.5rem; color: var(--color-gold); margin: 0; }
        .gold-text { color: var(--color-gold); }
        
        .luxury-card { background: var(--color-surface); border: 1px solid rgba(0,0,0,0.05); border-radius: 16px; padding: 2rem; }
        
        .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 1.5rem; }
        .full-width { grid-column: 1 / -1; }
        
        .category-input-group { display: flex; flex-direction: column; }
        .mt-2 { margin-top: 0.5rem; }
        
        .image-preview-admin { margin-top: 1.5rem; }
        .preview-box { width: 150px; height: 100px; border-radius: 8px; overflow: hidden; border: 1px solid rgba(0,0,0,0.1); margin-top: 0.5rem; }
        .preview-box img { width: 100%; height: 100%; object-fit: cover; }
        
        .form-actions { display: flex; gap: 1rem; margin-top: 2rem; }
        
        .table-responsive { overflow-x: auto; }
        .luxury-table { width: 100%; border-collapse: separate; border-spacing: 0 0.5rem; }
        .luxury-table th { padding: 1rem; text-align: left; color: var(--color-gold); font-weight: 600; border-bottom: 1px solid rgba(0,0,0,0.1); }
        .luxury-table td { padding: 1rem; background: var(--color-surface-alt); vertical-align: middle; }
        .luxury-table tr:hover td { background: var(--color-surface); }
        
        .item-mini-thumb img { width: 50px; height: 50px; border-radius: 8px; object-fit: cover; border: 1px solid rgba(212,175,55,0.3); }
        .badge-category { background: rgba(212,175,55,0.1); color: var(--color-gold); padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.8rem; font-weight: 500; }
        
        .actions-cell { display: flex; gap: 1rem; }
        .btn-icon { background: none; border: none; cursor: pointer; padding: 0.5rem; border-radius: 8px; transition: all 0.2s; }
        .btn-icon.edit { color: var(--color-gold); }
        .btn-icon.edit:hover { background: rgba(212,175,55,0.1); }
        .btn-icon.delete { color: #ff4d4d; }
        .btn-icon.delete:hover { background: rgba(255,77,77,0.1); }
        
        .loading-container { display: flex; justify-content: center; padding: 3rem; }
        .mt-4 { margin-top: 2rem; }
        .font-semibold { font-weight: 600; }
      `}</style>
    </div>
  )
}
