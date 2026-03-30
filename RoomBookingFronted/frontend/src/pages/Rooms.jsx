import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { roomsApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { getRoomImage } from '../utils/roomImages'

export default function Rooms() {
  const { user } = useAuth()
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState('')
  const [floorFilter, setFloorFilter] = useState('')
  const [searchFilter, setSearchFilter] = useState('')

  useEffect(() => {
    setLoading(true)
    const params = {}
    if (typeFilter) params.roomType = typeFilter
    if (floorFilter) params.floor = floorFilter

    roomsApi.list(params).then((data) => {
      let result = Array.isArray(data) ? data : data.content || data.rooms || []
      if (searchFilter) {
        result = result.filter(r =>
          r.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
          r.roomNumber?.toString().includes(searchFilter)
        )
      }
      setRooms(result)
    }).catch(() => setRooms([])).finally(() => setLoading(false))
  }, [typeFilter, floorFilter, searchFilter])

  return (
    <div className="container page-pad">
      <h1 className="section-title">Our Rooms</h1>
      <p className="section-subtitle">Choose your perfect stay</p>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem', alignItems: 'flex-end' }}>
        <div className="form-group filter-wrap" style={{ margin: 0 }}>
          <label>Search</label>
          <input
            type="text"
            placeholder="Room name or #..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
          />
        </div>

        <div className="form-group filter-wrap" style={{ margin: 0 }}>
          <label>Room type</label>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="">All Types</option>
            <option value="SINGLE">Single</option>
            <option value="DOUBLE">Double</option>
            <option value="SUITE">Suite</option>
          </select>
        </div>

        <div className="form-group filter-wrap" style={{ margin: 0 }}>
          <label>Floor</label>
          <select value={floorFilter} onChange={(e) => setFloorFilter(e.target.value)}>
            <option value="">All Floors</option>
            <option value="1">Floor 1</option>
            <option value="2">Floor 2</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="muted">Loading rooms…</p>
      ) : rooms.length === 0 ? (
        <p className="muted">No rooms found.</p>
      ) : (
        <div className="card-grid three">
          {rooms.map((room) => (
            <div key={room.id} className="room-card-wrapper">
              <Link 
                to={room.available !== false ? `/rooms/${room.id}/book` : '#'} 
                className={`card room-card ${room.available === false ? 'booked' : ''}`}
                onClick={(e) => room.available === false && e.preventDefault()}
              >
                <div className="card-image" style={{ backgroundImage: `url(${getRoomImage(room)})` }} />
                <div className="card-body">
                  <span className="tag" style={{ display: 'block', marginBottom: '4px' }}>{room.roomType || room.type || 'Room'}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Floor {room.floor} • Room {room.roomNumber}</span>
                  <h3 style={{ marginTop: '4px' }}>{room.name || `Room ${room.roomNumber}`}</h3>
                  <p className="desc">{room.description || 'Comfortable stay.'}</p>
                  <p className="price">RWF {room.pricePerNight || room.price || 0} <span>/ night</span></p>
                  <span className={`availability-badge ${room.available !== false ? 'available' : 'booked'}`}>
                    {room.available !== false ? '● Available' : '● Booked'}
                  </span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
      <style>{`
        .page-pad { padding-top: 2rem; padding-bottom: 3rem; }
        .filter-wrap { max-width: 200px; margin-bottom: 1.5rem; }
        .card-grid.three { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem; }
        .room-card { text-decoration: none; color: inherit; }
        .card-image { height: 200px; background-size: cover; background-position: center; }
        .card-body .tag { font-size: 0.75rem; color: var(--color-gold); text-transform: uppercase; }
        .card-body h3 { font-size: 1.25rem; margin: 0.5rem 0; }
        .card-body .desc { color: var(--color-text-muted); font-size: 0.9rem; margin-bottom: 0.75rem; }
        .card-body .price { color: var(--color-gold); font-weight: 600; }
        .card-body .price span { color: var(--color-text-muted); font-weight: 400; font-size: 0.9rem; }
        .availability-badge { 
          font-size: 0.85rem; 
          font-weight: 600; 
          display: block; 
          margin-top: 0.5rem;
        }
        .availability-badge.available { color: var(--color-success); }
        .availability-badge.booked { color: #ef4444; }
        
        .room-card.booked { cursor: not-allowed; opacity: 0.85; filter: grayscale(0.5); }

        .badge-premium { 
          display: inline-block; 
          background: var(--color-gold); 
          color: #000; 
          padding: 2px 6px; 
          font-size: 0.65rem; 
          font-weight: 700; 
          border-radius: 4px; 
          margin-bottom: 4px;
          text-transform: uppercase;
        }
      `}</style>
    </div>
  )
}
