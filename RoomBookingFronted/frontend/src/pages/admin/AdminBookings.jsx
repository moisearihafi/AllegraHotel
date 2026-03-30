import { useState, useEffect } from 'react'
import { bookingsApi } from '../../services/api'

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    bookingsApi.all().then((data) => {
      setBookings(Array.isArray(data) ? data : data.content || data.bookings || [])
    }).catch(() => setBookings([])).finally(() => setLoading(false))
  }, [])

  return (
    <div className="container page-pad">
      <h1 className="section-title">All Bookings</h1>
      <p className="section-subtitle">Room reservations report</p>
      {loading ? <p className="muted">Loading…</p> : bookings.length === 0 ? <p className="muted">No bookings.</p> : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Room</th>
                <th>Check-in</th>
                <th>Check-out</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>
                    <div className="customer-info">
                      <span className="customer-name">{b.customerName || b.name || '—'}</span>
                      <small className="muted">{b.userEmail || b.email}</small>
                    </div>
                  </td>
                  <td>{b.roomName || b.roomId}</td>
                  <td>{new Date(b.checkInDate).toLocaleDateString()}</td>
                  <td>{new Date(b.checkOutDate).toLocaleDateString()}</td>
                  <td>{b.totalPrice ?? '—'} RWF</td>
                  <td><span className={`status-tag ${b.status?.toLowerCase() || 'pending'}`}>{b.status || 'Confirmed'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <style>{`
        .page-pad { padding-top: 2rem; padding-bottom: 3rem; }
        .table-wrap { overflow-x: auto; background: var(--color-surface); border-radius: 12px; padding: 1rem; border: 1px solid rgba(0,0,0,0.05); }
        .admin-table { width: 100%; border-collapse: collapse; }
        .admin-table th, .admin-table td { padding: 1rem; text-align: left; border-bottom: 1px solid rgba(0,0,0,0.05); }
        .admin-table th { color: var(--color-gold); font-size: 0.85rem; text-transform: uppercase; letter-spacing: 1px; }
        
        .customer-info { display: flex; flex-direction: column; }
        .customer-name { font-weight: 600; color: var(--color-text); }
        
        .status-tag { font-size: 0.75rem; padding: 0.2rem 0.5rem; border-radius: 4px; font-weight: 600; text-transform: uppercase; }
        .status-tag.paid, .status-tag.confirmed { background: rgba(34, 197, 94, 0.1); color: var(--color-success); }
        .status-tag.pending { background: rgba(234, 179, 8, 0.1); color: #eab308; }
      `}</style>
    </div>
  )
}
