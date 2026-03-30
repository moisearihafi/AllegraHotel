import { useState, useEffect } from 'react'
import { menuApi } from '../../services/api'

export default function WaiterMenu() {
    const [items, setItems] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedCategory, setSelectedCategory] = useState('All')

    useEffect(() => {
        loadMenu()
    }, [])

    const loadMenu = async () => {
        try {
            const data = await menuApi.all()
            setItems(data)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const categories = ['All', ...new Set(items.map(item => item.category))]
    const filteredItems = selectedCategory === 'All'
        ? items
        : items.filter(item => item.category === selectedCategory)

    return (
        <div className="container page-pad">
            <div className="section-header">
                <div>
                    <h1 className="section-title">Hotel Menu</h1>
                    <p className="section-subtitle">Visual catalog to assist guests with choices</p>
                </div>
                <div className="category-filters">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            className={`filter-btn ${selectedCategory === cat ? 'active' : ''}`}
                            onClick={() => setSelectedCategory(cat)}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="loading-spinner">Loading menu...</div>
            ) : (
                <div className="waiter-menu-grid">
                    {filteredItems.map(item => (
                        <div key={item.id} className="menu-display-card card">
                            <div className="item-image-wrap">
                                <img src={item.imageUrl || 'https://via.placeholder.com/300x200?text=No+Image'} alt={item.name} />
                                <span className="item-price-tag">{item.price.toLocaleString()} RWF</span>
                            </div>
                            <div className="item-details">
                                <span className="item-cat">{item.category}</span>
                                <h3>{item.name}</h3>
                                <p className="item-desc">{item.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <style>{`
        .waiter-menu-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem; margin-top: 2rem; }
        .menu-display-card { overflow: hidden; height: 100%; display: flex; flex-direction: column; }
        .item-image-wrap { position: relative; height: 180px; }
        .item-image-wrap img { width: 100%; height: 100%; object-fit: cover; }
        .item-price-tag { position: absolute; bottom: 10px; right: 10px; background: var(--color-gold); color: #000; padding: 0.25rem 0.5rem; border-radius: 4px; font-weight: 700; font-size: 0.9rem; }
        .item-details { padding: 1.25rem; flex: 1; }
        .item-cat { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 1px; color: var(--color-gold); opacity: 0.8; }
        .item-details h3 { margin: 0.25rem 0 0.5rem; font-size: 1.1rem; }
        .item-desc { font-size: 0.85rem; color: var(--color-text-muted); line-height: 1.4; }
        
        .category-filters { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .filter-btn { background: var(--color-surface-alt); border: 1px solid rgba(0,0,0,0.1); padding: 0.5rem 1rem; border-radius: 6px; color: var(--color-text); cursor: pointer; transition: all 0.2s; }
        .filter-btn.active { background: var(--color-gold); color: var(--color-bg); border-color: var(--color-gold); font-weight: 600; }
      `}</style>
        </div>
    )
}
