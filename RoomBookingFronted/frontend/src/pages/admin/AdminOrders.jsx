import { useState, useEffect } from 'react'
import { ordersApi } from '../../services/api'
import { generateReceipt } from '../../utils/pdfGenerator'

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ordersApi.all().then((data) => {
      setOrders(Array.isArray(data) ? data : data.content || data.orders || [])
    }).catch(() => setOrders([])).finally(() => setLoading(false))
  }, [])

  return (
    <div className="container page-pad">
      <h1 className="section-title">All Orders</h1>
      <p className="section-subtitle">Restaurant orders report</p>
      {loading ? <p className="muted">Loading…</p> : orders.length === 0 ? <p className="muted">No orders.</p> : (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Guest</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Receipt</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.id}</td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 600, color: 'var(--color-gold)' }}>{o.customerName || o.name || '—'}</span>
                      <small className="muted">{o.userEmail || o.email}</small>
                      <div style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
                        {(o.items || []).map((item, idx) => (
                          <div key={idx} className="muted">
                            • {item.itemName || item.name} (x{item.quantity})
                          </div>
                        ))}
                      </div>
                    </div>
                  </td>
                  <td>{new Date(o.createdAt || o.orderDate).toLocaleString()}</td>
                  <td style={{ fontWeight: 600 }}>{o.totalAmount ?? o.totalPrice ?? 0} RWF</td>
                  <td><span className={`status-badge ${o.status}`}>{o.status || 'Placed'}</span></td>
                  <td>
                    <button 
                      className="btn btn-outline btn-sm"
                      onClick={() => generateReceipt(o)}
                    >
                      📄 Download
                    </button>
                  </td>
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
        .admin-table td { font-size: 0.95rem; }
        
        .status-badge { padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600; text-transform: uppercase; }
        .status-badge.PAID { background: rgba(76, 175, 80, 0.2); color: #4CAF50; }
        .status-badge.PENDING { background: rgba(255, 152, 0, 0.2); color: #FF9800; }
        .status-badge.PREPARING { background: rgba(33, 150, 243, 0.2); color: #2196F3; }

        .btn-sm { padding: 0.4rem 0.8rem; font-size: 0.8rem; }
      `}</style>
    </div>
  )
}
