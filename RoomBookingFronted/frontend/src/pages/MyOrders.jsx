import { useState, useEffect } from 'react'
import { ordersApi } from '../services/api'

export default function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ordersApi.myOrders().then((data) => {
      setOrders(Array.isArray(data) ? data : data.content || data.orders || [])
    }).catch(() => setOrders([])).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="container page-pad"><p className="muted">Loading…</p></div>

  return (
    <div className="container page-pad">
      <h1 className="section-title">My Orders</h1>
      <p className="section-subtitle">Your restaurant orders</p>
      {orders.length === 0 ? (
        <p className="muted">No orders yet.</p>
      ) : (
        <div className="list-wrap">
          {orders.map((o) => (
            <div key={o.id} className="card" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
              <p><strong>Order #{o.id}</strong> · {o.status || 'Placed'}</p>
              <p className="muted">{new Date(o.createdAt || o.orderDate).toLocaleString()}</p>
              <p>Total: RWF {o.totalAmount ?? o.totalPrice ?? '—'}</p>
            </div>
          ))}
        </div>
      )}
      <style>{`.page-pad { padding-top: 2rem; padding-bottom: 3rem; }`}</style>
    </div>
  )
}
