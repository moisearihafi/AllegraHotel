import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { menuApi } from '../services/api'
import { useCart } from '../context/CartContext'


const MENU_SLIDES = [
  { title: 'Fine Dining', subtitle: 'Our Main Menu', image: '/images/FoodMenu.png' },
  { title: 'Signature Flavors', subtitle: 'Specialty Combos', image: '/images/FoodTarrif.png' },
  { title: 'Premium Bar', subtitle: 'Crafted Cocktails & Drinks', image: '/images/BarDrinks.png' },
  { title: 'Refreshments', subtitle: 'Bar Tariff & Selection', image: '/images/BarTariff.png' }
]

const FALLBACK_IMAGES = {
  DRINK: '/images/dishes/cocktail.png',
  FOOD: '/images/dishes/special_beef.png',
  DESSERT: '/images/dishes/fruit_juice.png' // Using fruit juice as a sweet option if no dessert image
}

const getImageFallback = (item, currentCategory) => {
  const name = (item?.name || '').toLowerCase();
  const cat = (currentCategory || '').toLowerCase();
  
  if (cat.includes('drink') || cat.includes('bar') || cat.includes('wine') || cat.includes('beer') || 
      cat.includes('soft') || name.includes('soda') || name.includes('water') || name.includes('juice') || 
      name.includes('beer') || name.includes('wine') || name.includes('cocktail') || name.includes('fanta') || 
      name.includes('mutzig') || name.includes('amstel') || name.includes('skol')) {
    return FALLBACK_IMAGES.DRINK;
  }
  
  if (cat.includes('dessert') || name.includes('cake') || name.includes('ice cream') || name.includes('fruit')) {
    return FALLBACK_IMAGES.DESSERT;
  }

  return FALLBACK_IMAGES.FOOD;
}

export default function Restaurant() {
  const [categories, setCategories] = useState([])
  const [category, setCategory] = useState('')
  const [items, setItems] = useState([])
  const [featuredItems, setFeaturedItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [searchFilter, setSearchFilter] = useState('')
  const [slideIndex, setSlideIndex] = useState(0)
  const { addItem } = useCart()

  useEffect(() => {
    setLoadingCategories(true)
    menuApi.categories().then((data) => {
      setCategories(data)
      if (data.length > 0) setCategory(data[0])
    }).finally(() => setLoadingCategories(false))

    menuApi.all().then((data) => {
      const list = Array.isArray(data) ? data : data.items || data.menu || []
      setFeaturedItems(list.filter(item => item.imageUrl || item.image))
    })
  }, [])

  useEffect(() => {
    const t = setInterval(() => setSlideIndex((i) => (i + 1) % MENU_SLIDES.length), 5000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!category) return
    setLoading(true)
    menuApi.byCategory(category).then((data) => {
      let result = Array.isArray(data) ? data : data.items || data.menu || []
      if (searchFilter) {
        result = result.filter(item =>
          item.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
          item.description?.toLowerCase().includes(searchFilter.toLowerCase())
        )
      }
      setItems(result)
    }).catch(() => setItems([])).finally(() => setLoading(false))
  }, [category, searchFilter])

  const handleAdd = (item) => {
    addItem({ id: item.id, name: item.name, price: item.price, imageUrl: item.imageUrl || item.image }, 1)
    toast.success(`Added ${item.name} to cart`)
  }

  return (
    <div className="restaurant-page restaurant-redesign">
      {/* Menu Hero Slider - Keeping but ensuring it fits the new vibe */}
      <section className="menu-hero">
        <div className="hero-slider">
          {MENU_SLIDES.map((s, i) => (
            <div
              key={i}
              className={`hero-slide ${i === slideIndex ? 'active' : ''}`}
              style={{ backgroundImage: `url(${s.image})` }}
            >
              <div className="hero-overlay" />
              <div className="hero-content">
                <h1>{s.title}</h1>
                <p>{s.subtitle}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="hero-dots">
          {MENU_SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              className={i === slideIndex ? 'active' : ''}
              onClick={() => setSlideIndex(i)}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </section>
      
      {/* Luxury Search Experience */}
      <div className="container">
        <div className="luxury-search-box animate-in">
          <span className="search-icon">
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </span>
          <input
            type="text"
            placeholder="Search our fine selection..."
            className="luxury-search-input glass-pill"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
          />
        </div>
      </div>

      {featuredItems.length > 0 && !searchFilter && (
        <section className="featured-section">
          <div className="container">
            <h2 className="section-title">Chef's Recommendations</h2>
            <p className="section-subtitle">Specially selected for our guests</p>
            <div className="featured-scroll">
              {featuredItems.map((item) => (
                <div key={item.id} className="featured-item" onClick={() => handleAdd(item)}>
                  <div 
                    className="featured-img" 
                    style={{ 
                      backgroundImage: `url('${item.imageUrl || item.image || getImageFallback(item, '')}')`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      backgroundColor: '#1a1f24'
                    }} 
                  />
                  <div className="featured-info">
                    <h4>{item.name}</h4>
                    <p>RWF {item.price.toLocaleString()}</p>
                    <span className="add-badge">+ Add</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Categories Sticky Navigation */}
      <div className="category-nav-wrapper">
        <nav className="category-nav glass-pill animate-in">
          {loadingCategories ? (
            <span className="muted" style={{ padding: '0.5rem 1rem' }}>Loading menu...</span>
          ) : (
            categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`cat-btn ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))
          )}
        </nav>
      </div>

      <div className="container">
        {loading ? (
          <div className="loading-screen">
            <div className="pulse"></div>
            <p>Preparing the menu...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center muted" style={{ padding: '4rem 0' }}>
            <p>We couldn't find any items matching your criteria.</p>
          </div>
        ) : (
          <div className="menu-display-grid">
            {items.map((item, index) => (
              <div 
                key={item.id} 
                className="premium-menu-card animate-in"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="item-image-wrapper">
                  <img 
                    src={item.imageUrl || item.image || getImageFallback(item, category)} 
                    alt={item.name} 
                    className="item-image"
                    onError={(e) => {
                      e.target.onerror = null; // Prevent infinite loop
                      e.target.src = getImageFallback(item, category);
                    }}
                  />
                  <div className="item-overlay" />
                  <span className="item-price-tag">RWF {item.price.toLocaleString()}</span>
                </div>
                
                <div className="item-content">
                  <h3 className="item-name">{item.name}</h3>
                  <p className="item-description">{item.description || 'A specialty prepared with fresh ingredients and authentic flavors.'}</p>
                  
                  <div className="item-footer">
                    <button 
                      type="button" 
                      className="add-cart-btn-luxury"
                      onClick={() => handleAdd(item)}
                    >
                      Add to Selection
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .menu-hero { position: relative; height: 90vh; min-height: 500px; overflow: hidden; }
        .hero-slider { position: absolute; inset: 0; }
        .hero-slide { position: absolute; inset: 0; background-size: contain; background-repeat: no-repeat; background-position: center; opacity: 0; transition: opacity 0.6s ease; background-color: #0f1419; }
        .hero-slide.active { opacity: 1; z-index: 1; }
        .hero-overlay { position: absolute; inset: 0; background: linear-gradient(to top, rgba(15,20,25,0.8), transparent); }
        .hero-content { position: absolute; bottom: 15%; left: 50%; transform: translateX(-50%); text-align: center; width: 90%; z-index: 2; }
        .hero-content h1 { font-family: var(--font-display); font-size: 3rem; color: var(--color-gold); margin-bottom: 0.5rem; text-shadow: 0 2px 10px rgba(0,0,0,0.5); }
        .hero-content p { color: white; font-size: 1.25rem; font-weight: 500; text-shadow: 0 2px 5px rgba(0,0,0,0.5); }
        .hero-dots { position: absolute; bottom: 2rem; left: 50%; transform: translateX(-50%); display: flex; gap: 0.5rem; z-index: 3; }
        .hero-dots button { width: 10px; height: 10px; border-radius: 50%; border: 2px solid var(--color-gold); background: transparent; cursor: pointer; transition: background 0.2s; }
        .hero-dots button.active { background: var(--color-gold); }

        .menu-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1rem; }
        .menu-item { display: flex; flex-direction: column; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); }
        .menu-item-body { padding: 1.25rem; flex: 1; display: flex; flex-direction: column; gap: 0.5rem; }
        .menu-item-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; }
        .menu-item-header h3 { margin: 0; font-size: 1.1rem; color: white; }
        .menu-desc { color: var(--color-text-muted); font-size: 0.85rem; margin: 0; line-height: 1.4; }
        .menu-price { color: var(--color-gold); font-weight: 600; font-size: 1rem; white-space: nowrap; margin: 0; }
        .menu-item-actions { margin-top: 0.5rem; display: flex; justify-content: flex-end; }
        .btn-sm { padding: 0.4rem 0.8rem; font-size: 0.85rem; }

        .featured-section { background: rgba(255,255,255,0.02); padding: 3rem 0; border-top: 1px solid rgba(255,255,255,0.05); border-bottom: 1px solid rgba(255,255,255,0.05); }
        .featured-scroll { display: flex; gap: 1.5rem; overflow-x: auto; padding: 1rem 0; scroll-behavior: smooth; -ms-overflow-style: none; scrollbar-width: none; }
        .featured-scroll::-webkit-scrollbar { display: none; }
        .featured-item { flex: 0 0 260px; background: #1a1f24; border: 1px solid rgba(212,175,55,0.2); border-radius: 12px; overflow: hidden; cursor: pointer; transition: transform 0.3s, border-color 0.3s; }
        .featured-item:hover { transform: translateY(-5px); border-color: var(--color-gold); }
        .featured-img { height: 160px; background-size: cover; background-position: center; }
        .featured-info { padding: 1rem; position: relative; }
        .featured-info h4 { margin: 0 0 0.25rem 0; font-size: 1rem; color: white; }
        .featured-info p { margin: 0; color: var(--color-gold); font-weight: 600; font-size: 0.9rem; }
        .add-badge { position: absolute; right: 1rem; bottom: 1rem; background: var(--color-gold); color: black; font-size: 0.7rem; font-weight: 700; padding: 0.2rem 0.5rem; border-radius: 4px; text-transform: uppercase; }
      `}</style>
    </div>
  )
}
