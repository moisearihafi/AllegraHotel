import { useState, useEffect } from 'react'
import { bookingsApi, ordersApi } from '../../services/api'
import toast from 'react-hot-toast'

export default function WaiterActiveServices() {
    const [bookings, setBookings] = useState([])
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('ALL') // ALL, PAID, PENDING

    useEffect(() => {
        fetchData()
        const interval = setInterval(fetchData, 10000) // Poll every 10s
        return () => clearInterval(interval)
    }, [])

    const fetchData = async () => {
        try {
            const [allBookings, allOrders] = await Promise.all([
                bookingsApi.all(),
                ordersApi.all()
            ])
            setBookings(allBookings)
            setOrders(allOrders)
        } catch (err) {
            console.error('Fetch error:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleUpdateStatus = async (type, id, status) => {
        try {
            if (type === 'BOOKING') {
                await bookingsApi.updateStatus(id, status)
            } else {
                await ordersApi.updateStatus(id, status)
            }
            toast.success('Status updated')
            fetchData()
        } catch (err) {
            toast.error('Failed to update status')
        }
    }

    const combinedItems = [
        ...bookings.map(b => ({ ...b, type: 'BOOKING', id: b.id, amount: b.totalPrice, displayDate: b.checkInDate || b.createdAt, payStatus: b.paymentStatus || 'PENDING' })),
        ...orders.map(o => ({ ...o, type: 'ORDER', id: o.id, amount: o.totalAmount, displayDate: o.createdAt, payStatus: o.paymentStatus || 'PENDING' }))
    ].sort((a, b) => {
        const dateA = new Date(a.displayDate || 0)
        const dateB = new Date(b.displayDate || 0)
        return dateB - dateA
    })

    const filteredItems = combinedItems.filter(item => {
        if (filter === 'ALL') return true
        return item.payStatus === filter
    })

    return (
        <div className="container page-pad">
            <div className="section-header">
                <div>
                    <h1 className="section-title">Active Services</h1>
                    <p className="section-subtitle">Monitor confirmed payments to provide service</p>
                </div>
                <div className="filter-group">
                    <button className={`btn-chip ${filter === 'ALL' ? 'active' : ''}`} onClick={() => setFilter('ALL')}>All</button>
                    <button className={`btn-chip ${filter === 'PAID' ? 'active' : ''}`} onClick={() => setFilter('PAID')}>Paid Only</button>
                    <button className={`btn-chip ${filter === 'PENDING' ? 'active' : ''}`} onClick={() => setFilter('PENDING')}>Waiting for Payment</button>
                </div>
            </div>

            {loading ? <p>Loading activity...</p> : (
                <div className="services-grid">
                    {filteredItems.map(item => (
                        <div key={`${item.type || 'N/A'}-${item.id || Date.now()}`} className={`service-card card ${item.payStatus === 'PAID' ? 'border-success' : ''}`}>
                            <div className="card-top">
                                <span className={`type-tag ${item.type || 'UNKNOWN'}`}>{item.type || 'N/A'}</span>
                                <span className={`pay-status ${(item.payStatus || 'PENDING').toLowerCase()}`}>
                                    {item.payStatus === 'PAID' ? '✅ PAID' : '⏳ PENDING'}
                                </span>
                            </div>

                            <div className="card-mid">
                                <h4>#{item.id} - {item.userEmail || item.customerName || 'Guest'}</h4>
                                <p className="muted">
                                    {item.type === 'BOOKING' ? `Room: ${item.roomName || item.roomId}` : `${item.items?.length || 0} Menu Items`}
                                </p>
                                <div className="price-row">
                                    <span>Total Amount:</span>
                                    <strong>{(item.amount || 0).toLocaleString()} RWF</strong>
                                </div>
                            </div>

                            <div className="card-bottom">
                                {item.payStatus === 'PAID' ? (
                                    <button className="btn btn-primary full-width" onClick={() => handleUpdateStatus(item.type, item.id, item.type === 'BOOKING' ? 'COMPLETED' : 'SERVED')}>
                                        Provide Service
                                    </button>
                                ) : (
                                    <p className="warning-text">⚠️ Wait for payment confirmation</p>
                                )}
                            </div>
                        </div>
                    ))}
                    {filteredItems.length === 0 && <p className="muted center">No active services matching filter.</p>}
                </div>
            )}

            <style>{`
        .page-pad { padding-top: 2rem; padding-bottom: 3rem; }
        .filter-group { display: flex; gap: 0.5rem; }
        .btn-chip { background: var(--color-surface-alt); border: 1px solid rgba(0,0,0,0.1); padding: 0.4rem 1rem; border-radius: 20px; color: var(--color-text); cursor: pointer; font-size: 0.85rem; }
        .btn-chip.active { background: var(--color-gold); color: var(--color-bg); font-weight: 600; border-color: var(--color-gold); }
        
        .services-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.5rem; margin-top: 2rem; }
        .service-card { padding: 1.5rem; border: 1px solid rgba(0,0,0,0.05); transition: transform 0.2s; }
        .service-card:hover { transform: translateY(-4px); }
        .border-success { border-color: #4CAF50 !important; box-shadow: 0 0 15px rgba(76, 175, 80, 0.1); }
        
        .card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
        .type-tag { font-size: 0.7rem; font-weight: 700; padding: 0.15rem 0.5rem; border-radius: 4px; }
        .type-tag.BOOKING { background: rgba(64, 196, 255, 0.1); color: #40c4ff; }
        .type-tag.ORDER { background: rgba(255, 171, 0, 0.1); color: #ffab00; }
        
        .pay-status { font-size: 0.8rem; font-weight: 700; }
        .pay-status.paid { color: #4CAF50; }
        .pay-status.pending { color: #ffab00; }
        
        .card-mid { margin-bottom: 1.5rem; }
        .card-mid h4 { margin-bottom: 0.25rem; font-size: 1rem; }
        .price-row { display: flex; justify-content: space-between; margin-top: 1rem; font-size: 0.9rem; }
        .price-row strong { color: var(--color-gold); }
        
        .warning-text { text-align: center; color: #ffab00; font-size: 0.85rem; font-weight: 500; background: rgba(255, 171, 0, 0.05); padding: 0.5rem; border-radius: 6px; }
        .full-width { width: 100%; }
        .center { text-align: center; grid-column: 1 / -1; padding-top: 2rem; }
      `}</style>
        </div>
    )
}
