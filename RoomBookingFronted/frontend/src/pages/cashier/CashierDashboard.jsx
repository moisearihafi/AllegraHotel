import { useState, useEffect } from 'react'
import { bookingsApi, ordersApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { generateReceipt } from '../../utils/pdfGenerator'
import { printThermalReceipt } from '../../utils/thermalPrinter'
import { StatCardSkeleton, TableSkeleton } from '../../components/Skeleton'

export default function CashierDashboard() {
    const [items, setItems] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState({ daily: 0, weekly: 0, monthly: 0 })
    const { user } = useAuth()

    useEffect(() => {
        fetchData()
        const interval = setInterval(fetchData, 15000)
        return () => clearInterval(interval)
    }, [])

    const fetchData = async () => {
        try {
            const [bookings, orders] = await Promise.all([
                bookingsApi.all(),
                ordersApi.all()
            ])

            const combined = [
                ...bookings.map(b => ({ ...b, type: 'BOOKING', amount: b.totalPrice, date: b.createdAt || b.checkInDate })),
                ...orders.map(o => ({ ...o, type: 'ORDER', amount: o.totalAmount, date: o.createdAt }))
            ].sort((a, b) => new Date(b.date) - new Date(a.date))

            setItems(combined)
            calculateStats(combined)
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const filteredItems = items.filter(item => 
        (item.customerName || item.userEmail || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.id.toString().includes(searchTerm)
    )

    const calculateStats = (allData) => {
        const now = new Date()
        const paidItems = allData.filter(i => i.paymentStatus === 'PAID')

        const daily = paidItems.filter(i => new Date(i.date).toDateString() === now.toDateString())
            .reduce((sum, i) => sum + (Number(i.amount) || 0), 0)

        const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        const weekly = paidItems.filter(i => new Date(i.date) > oneWeekAgo)
            .reduce((sum, i) => sum + (Number(i.amount) || 0), 0)

        const monthly = paidItems.filter(i => new Date(i.date).getMonth() === now.getMonth())
            .reduce((sum, i) => sum + (Number(i.amount) || 0), 0)

        setStats({ daily, weekly, monthly })
    }

    const handleConfirmPayment = async (item) => {
        try {
            if (item.type === 'BOOKING') {
                await bookingsApi.updateStatus(item.id, null, 'PAID', user.id)
            } else {
                await ordersApi.updateStatus(item.id, null, 'PAID', user.id)
            }
            toast.success('Payment Received! Signal sent to Waiter.')
            fetchData()
        } catch (err) {
            toast.error('Failed to update payment status')
        }
    }

    const handleCheckIn = async (id) => {
        try {
            await bookingsApi.checkIn(id)
            toast.success('Guest Checked In!')
            fetchData()
        } catch (err) {
            toast.error('Failed to check in')
        }
    }

    const handleCheckOut = async (id) => {
        try {
            const data = await bookingsApi.checkOut(id)
            toast.success(`Check-Out Successful! Total nights: ${data.nights}. Total: ${data.totalPrice} RWF`)
            fetchData()
        } catch (err) {
            toast.error('Failed to check out')
        }
    }

    if (loading) {
        return (
            <div className="container animate-in" style={{ paddingTop: '2rem' }}>
                <div className="revenue-stats">
                    <StatCardSkeleton />
                    <StatCardSkeleton />
                    <StatCardSkeleton />
                </div>
                <div style={{ marginTop: '2rem' }}>
                    <TableSkeleton rows={12} />
                </div>
            </div>
        )
    }

    return (
        <div className="container animate-in">
            <header className="dash-header glass-card" style={{ padding: '1.5rem', borderRadius: 'var(--radius)', marginBottom: '2.5rem' }}>
                <div>
                    <h2 className="gold-gradient-text" style={{ fontSize: '1.8rem', margin: 0 }}>Cashier Desk</h2>
                    <p className="muted" style={{ fontSize: '0.9rem' }}>Managing transactions for <span style={{ color: 'var(--color-gold)' }}>{user.name}</span></p>
                </div>
                <div className="live-badge">
                    <span className="pulsing-dot"></span> Register Active
                </div>
            </header>

            <div className="search-box glass-card" style={{ padding: '1.25rem', marginBottom: '2rem', borderRadius: 'var(--radius)' }}>
                <input 
                    type="text" 
                    placeholder="Search by ID, name or email..." 
                    className="luxury-search-input"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    style={{ margin: 0 }}
                />
            </div>

            <div className="revenue-stats">
                <div className="stat-card">
                    <span className="label">Daily Revenue</span>
                    <div className="value">{(stats.daily || 0).toLocaleString()} RWF</div>
                </div>
                <div className="stat-card">
                    <span className="label">Weekly Revenue</span>
                    <div className="value">{(stats.weekly || 0).toLocaleString()} RWF</div>
                </div>
                <div className="stat-card">
                    <span className="label">Monthly Revenue</span>
                    <div className="value">{(stats.monthly || 0).toLocaleString()} RWF</div>
                </div>
            </div>

            <div className="transaction-section card">
                <h3 className="section-title">Transactions & Payments</h3>
                <div className="table-responsive">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Type</th>
                                <th>Customer</th>
                                <th>Qty</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredItems.map((item) => (
                                <tr key={`${item.type}-${item.id}`}>
                                    <td>#{item.id}</td>
                                    <td><span className={`badge ${item.type || 'UNKNOWN'}`}>{item.type || 'N/A'}</span></td>
                                    <td>{item.customerName || item.userEmail || 'Guest'}</td>
                                    <td>{item.type === 'ORDER' ? (item.items?.length || 0) : 1}</td>
                                    <td className="amount">{(item.amount || 0).toLocaleString()} RWF</td>
                                    <td>
                                        <span className={`status-dot ${(item.paymentStatus || 'PENDING') === 'PAID' ? 'paid' : 'pending'}`}></span>
                                        {item.paymentStatus || 'PENDING'}
                                    </td>
                                    <td className="muted">{item.date ? new Date(item.date).toLocaleDateString() : 'N/A'}</td>
                                    <td>
                                        <div className="action-btns">
                                            {item.type === 'BOOKING' && (
                                                <>
                                                    {item.status === 'CONFIRMED' && (
                                                        <button className="btn btn-outline btn-sm" onClick={() => handleCheckIn(item.id)}>
                                                            Check In
                                                        </button>
                                                    )}
                                                    {item.status === 'CHECKED_IN' && (
                                                        <button className="btn btn-outline btn-sm" onClick={() => handleCheckOut(item.id)} style={{ borderColor: 'var(--color-gold)', color: 'var(--color-gold)' }}>
                                                            Check Out
                                                        </button>
                                                    )}
                                                </>
                                            )}
                                            {item.paymentStatus !== 'PAID' ? (
                                                <button className="btn btn-primary btn-sm" onClick={() => handleConfirmPayment(item)}>
                                                    Confirm Payment
                                                </button>
                                            ) : (
                                                <>
                                                    <button className="btn btn-outline btn-sm" onClick={() => generateReceipt(item)}>
                                                        📥 Receipt
                                                    </button>
                                                    <button className="btn btn-primary btn-sm" onClick={() => printThermalReceipt(item)} style={{ background: '#2d5a27', borderColor: '#2d5a27' }}>
                                                        🖨️ Thermal
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {items.length === 0 && <p className="empty-msg">No transactions found.</p>}
                </div>
            </div>

            <style>{`
        .page-pad { padding-top: 2rem; padding-bottom: 3rem; }
        .dashboard-title { color: var(--color-gold); font-size: 2.2rem; font-family: var(--font-display); }
        .welcome-msg { color: var(--color-text-muted); }
        
        .revenue-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin: 2rem 0; }
        .stat-card { background: var(--color-surface); padding: 1.5rem; border-radius: 12px; border: 1px solid rgba(0,0,0,0.05); text-align: center; }
        .stat-card .label { color: var(--color-text-muted); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 1px; }
        .stat-card .value { font-size: 1.6rem; font-weight: 700; color: var(--color-gold-dark); margin-top: 0.5rem; }

        .transaction-section { padding: 2rem; border-radius: 16px; }
        .section-title { margin-bottom: 1.5rem; font-size: 1.25rem; }
        
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 1rem; text-align: left; border-bottom: 1px solid rgba(0,0,0,0.05); }
        th { color: var(--color-text-muted); font-weight: 500; font-size: 0.85rem; text-transform: uppercase; }
        
        .badge { font-size: 0.7rem; font-weight: 700; padding: 0.2rem 0.5rem; border-radius: 4px; }
        .badge.BOOKING { background: rgba(64, 196, 255, 0.1); color: #40c4ff; }
        .badge.ORDER { background: rgba(255, 171, 0, 0.1); color: #ffab00; }
        
        .amount { font-weight: 600; color: var(--color-gold); }
        .status-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 8px; }
        .status-dot.paid { background: #4CAF50; box-shadow: 0 0 5px #4CAF50; }
        .status-dot.pending { background: #ffab00; }
        .status-dot.CHECKED_IN { background: #2196F3; box-shadow: 0 0 5px #2196F3; }
        .status-dot.CHECKED_OUT { background: #9E9E9E; }
        
        .action-btns { display: flex; gap: 0.5rem; }
        .btn-sm { padding: 0.4rem 0.8rem; font-size: 0.8rem; }
        
        .status-indicator { display: flex; align-items: center; gap: 0.75rem; background: rgba(34, 197, 94, 0.1); color: #22c55e; padding: 0.5rem 1rem; border-radius: 20px; font-weight: 700; font-size: 0.8rem; }
        .pulse { width: 8px; height: 8px; background: #22c55e; border-radius: 50%; box-shadow: 0 0 0 rgba(34, 197, 94, 0.4); animation: pulse 2s infinite; }
        @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); } 70% { box-shadow: 0 0 0 10px rgba(34, 197, 94, 0); } 100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); } }

        .empty-msg { text-align: center; color: var(--color-text-muted); padding: 3rem; }

        @media (max-width: 900px) {
          .revenue-stats { grid-template-columns: 1fr; }
        }
      `}</style>
        </div>
    )
}
