import { useState, useEffect } from 'react'
import { bookingsApi } from '../services/api'

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    bookingsApi.myBookings().then((data) => {
      setBookings(Array.isArray(data) ? data : data.content || data.bookings || [])
    }).catch(() => setBookings([])).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="container page-pad"><p className="muted">Loading…</p></div>

  return (
    <div className="container page-pad">
      <h1 className="section-title">My Bookings</h1>
      <p className="section-subtitle">Your room reservations</p>
      {bookings.length === 0 ? (
        <p className="muted">No bookings yet.</p>
      ) : (
        <div className="list-wrap">
          {bookings.map((b) => (
            <div key={b.id} className="card" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
              <p><strong>{b.roomName || `Room #${b.roomId}`}</strong></p>
              <p className="muted">Check-in: {b.checkInDate} — Check-out: {b.checkOutDate}</p>
              <p>Guests: {b.numberOfGuests} · Total: RWF {b.totalPrice ?? '—'}</p>
              <span className="status">{b.status || 'Confirmed'}</span>
            </div>
          ))}
        </div>
      )}
      <style>{`.page-pad { padding-top: 2rem; padding-bottom: 3rem; } .status { font-size: 0.85rem; color: var(--color-gold); }`}</style>
    </div>
  )
}
