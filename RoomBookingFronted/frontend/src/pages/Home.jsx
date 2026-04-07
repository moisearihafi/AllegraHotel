import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { roomsApi, menuApi } from '../services/api'
import { getRoomImage } from '../utils/roomImages'
import './Home.css'

const SLIDES = [
  { title: 'Welcome to Allegra Hotel', subtitle: 'Where comfort meets elegance', image: '/images/7Y3A4468.JPG.jpeg' },
  { title: 'Luxury Rooms', subtitle: 'Rest in style', image: '/images/7Y3A4469.JPG.jpeg' },
  { title: 'Fine Dining', subtitle: 'Exceptional cuisine', image: '/images/7Y3A4769.JPG.jpeg' }
]

export default function Home() {
  const [slideIndex, setSlideIndex] = useState(0)
  const [featuredRooms, setFeaturedRooms] = useState([])
  const [featuredDishes, setFeaturedDishes] = useState([])
  const [dishScroll, setDishScroll] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setSlideIndex((i) => (i + 1) % SLIDES.length), 5000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    roomsApi.list({ limit: 3 }).then(setFeaturedRooms).catch(() => setFeaturedRooms([]))
  }, [])
  useEffect(() => {
    menuApi.all().then((data) => {
      const list = Array.isArray(data) ? data : data.items || data.menu || []
      // Prioritize items with images for the home page
      const withImages = list.filter(item => item.imageUrl || item.image)
      const withoutImages = list.filter(item => !item.imageUrl && !item.image)
      setFeaturedDishes([...withImages, ...withoutImages].slice(0, 12))
    }).catch(() => setFeaturedDishes([]))
  }, [])

  const handleDishPrev = () => setDishScroll((prev) => Math.max(0, prev - 1))
  const handleDishNext = () => setDishScroll((prev) => Math.min(featuredDishes.length - 3, prev + 1))

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-slider">
          {SLIDES.map((s, i) => (
            <div
              key={i}
              className={`hero-slide ${i === slideIndex ? 'active' : ''}`}
              style={{ backgroundImage: `url(${s.image})` }}
            >
              <div className="hero-overlay" />
              <div className="hero-content animate-in">
                <h1 className="gold-gradient-text">{s.title}</h1>
                <p className="luxury-subtitle">{s.subtitle}</p>
                <div className="hero-actions" style={{ marginTop: '2rem' }}>
                    <Link to="/rooms" className="btn btn-primary" style={{ padding: '0.8rem 2rem' }}>Experience Luxury</Link>
                    <Link to="/restaurant" className="btn btn-outline" style={{ marginLeft: '1rem', padding: '0.8rem 2rem' }}>Fine Dining</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="hero-dots">
          {SLIDES.map((_, i) => (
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

      <section className="section">
        <div className="container">
          <h2 className="section-title gold-gradient-text">Featured Suites</h2>
          <p className="section-subtitle">Handpicked sanctuaries for your maximum comfort</p>
          <div className="card-grid three">
            {featuredRooms.length === 0 ? (
              <p className="muted">Loading rooms…</p>
            ) : (
              featuredRooms.map((room) => (
                <Link to={`/rooms/${room.id}/book`} key={room.id} className="card room-card">
                  <div className="card-image" style={{ backgroundImage: `url(${getRoomImage(room)})` }} />
                  <div className="card-body">
                    <span className="tag">{room.roomType || room.type || 'Room'}</span>
                    <h3>{room.name || `Room ${room.id}`}</h3>
                    <p className="desc">{room.description || 'Comfortable stay.'}</p>
                    <p className="price">RWF {room.pricePerNight || room.price || 0} <span>/ night</span></p>
                  </div>
                </Link>
              ))
            )}
          </div>
          <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
            <Link to="/rooms" className="btn btn-outline">View All Rooms</Link>
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container dish-carousel-container">
          <h2 className="section-title gold-gradient-text">Gastronomic Excellence</h2>
          <p className="section-subtitle">A journey through refined flavors and chef's masterpieces</p>
          
          <div className="carousel-wrapper">
            <button 
              className="carousel-control prev" 
              onClick={handleDishPrev}
              disabled={dishScroll === 0}
            >
              &lt;
            </button>
            
            <div className="carousel-track-container">
              <div className="card-grid dish-carousel-grid" style={{ transform: `translateX(-${dishScroll * (100 / 3)}%)` }}>
                {featuredDishes.length === 0 ? (
                  <p className="muted">Loading menu…</p>
                ) : (
                  featuredDishes.map((item) => (
                    <Link to="/restaurant" key={item.id} className="card dish-card carousel-item">
                      <div className="card-image small" style={{ backgroundImage: `url(${item.imageUrl || item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80'})` }} />
                      <div className="card-body">
                        <span className="tag">{item.category || 'Dish'}</span>
                        <h3>{item.name}</h3>
                        <p className="price">RWF {item.price || 0}</p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>

            <button 
              className="carousel-control next" 
              onClick={handleDishNext}
              disabled={dishScroll >= featuredDishes.length - 3}
            >
              &gt;
            </button>
          </div>

          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/restaurant" className="btn btn-outline">View Full Menu</Link>
          </div>
        </div>
      </section>

      <section id="contact" className="section contact-section">
        <div className="container">
          <h2 className="section-title gold-gradient-text">Contact & Concierge</h2>
          <p className="section-subtitle">Always here to assist with your inquiries</p>
          <div className="contact-grid">
            <div className="contact-card">
              <span className="contact-icon">📍</span>
              <h4>Address</h4>
              <p>Allegra Hotel Avenue, kigali Karuruma</p>
            </div>
            <div className="contact-card">
              <span className="contact-icon">📞</span>
              <h4>Phone</h4>
              <p>0791955446</p>
            </div>
            <div className="contact-card">
              <span className="contact-icon">✉️</span>
              <h4>Email</h4>
              <p>allegrahotelkigali@gmail.com</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
