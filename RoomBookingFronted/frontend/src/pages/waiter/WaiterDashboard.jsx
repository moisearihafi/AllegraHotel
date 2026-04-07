import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { bookingsApi, ordersApi } from '../../services/api'
import { StatCardSkeleton, TableSkeleton } from '../../components/Skeleton'

export default function WaiterDashboard() {
    const [counts, setCounts] = useState({ pending: 0, paid: 0 })
    const [transactions, setTransactions] = useState([])
    const [loading, setLoading] = useState(true)
    const { user } = useAuth()

    useEffect(() => {
        fetchData()
        const interval = setInterval(fetchData, 15000)
        return () => clearInterval(interval)
    }, [])

    const fetchData = async () => {
        try {
            const [b, o] = await Promise.all([bookingsApi.all(), ordersApi.all()])
            const all = [
                ...b.map(item => ({ ...item, type: 'BOOKING', date: item.createdAt || item.checkInDate, amount: item.totalPrice })),
                ...o.map(item => ({ ...item, type: 'ORDER', date: item.createdAt, amount: item.totalAmount }))
            ].sort((a, b) => new Date(b.date) - new Date(a.date))

            setTransactions(all)
            setCounts({
                pending: all.filter(i => i.paymentStatus === 'PENDING').length,
                paid: all.filter(i => i.paymentStatus === 'PAID').length
            })
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const cards = [
        { title: 'Active Services', icon: '🛎️', desc: 'Identify paid orders & provide service.', path: '/waiter/services', color: '#4CAF50', badge: counts.paid },
        { title: 'Assisted Order', icon: '📝', desc: 'Place orders/bookings for walk-in guests.', path: '/waiter/order', color: '#ffd700' },
        { title: 'Hotel Menu', icon: '📖', desc: 'View items to explain to customers.', path: '/waiter/menu', color: '#40c4ff' },
        { title: 'Pending Payments', icon: '⏳', desc: 'Monitor guests waiting for cashier.', path: '/waiter/services', color: '#ffab00', badge: counts.pending }
    ]

    if (loading) {
        return (
            <div className="container animate-in" style={{ paddingTop: '2rem' }}>
                <div className="waiter-nav-grid">
                    <StatCardSkeleton />
                    <StatCardSkeleton />
                    <StatCardSkeleton />
                    <StatCardSkeleton />
                </div>
                <div style={{ marginTop: '2.5rem' }}>
                    <TableSkeleton rows={8} />
                </div>
            </div>
        )
    }

    return (
        <div className="container animate-in">
            <header className="dash-header glass-card" style={{ padding: '1.5rem', borderRadius: 'var(--radius)', marginBottom: '2.5rem' }}>
                <div>
                    <h2 className="gold-gradient-text" style={{ fontSize: '1.8rem', margin: 0 }}>Waiter Hub</h2>
                    <p className="muted" style={{ fontSize: '0.9rem' }}>Ready for service, <span style={{ color: 'var(--color-gold)' }}>{user?.name}</span></p>
                </div>
                <div className="live-badge">
                    <span className="pulsing-dot"></span> Online
                </div>
            </header>

            <section className="stats-strip card">
                <div className="stat-box">
                    <strong>{counts.paid}</strong>
                    <span>Orders Ready for Service</span>
                </div>
                <div className="divider"></div>
                <div className="stat-box">
                    <strong>{counts.pending}</strong>
                    <span>Waiting for Payment</span>
                </div>
            </section>

            <div className="waiter-nav-grid">
                {cards.map((card, i) => (
                    <Link to={card.path} key={i} className="waiter-card card">
                        {card.badge > 0 && <span className="card-badge">{card.badge}</span>}
                        <div className="waiter-icon" style={{ backgroundColor: card.color + '22', color: card.color }}>{card.icon}</div>
                        <h3>{card.title}</h3>
                        <p>{card.desc}</p>
                        <span className="arrow-link">Open Tool →</span>
                    </Link>
                ))}
            </div>

            <section className="transaction-feed card" style={{ marginTop: '2.5rem', padding: '2rem' }}>
                <h3 style={{ marginBottom: '1.5rem', color: 'var(--color-gold)' }}>Live Transaction Feed</h3>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: 100 + '%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', textTransform: 'uppercase', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Time</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Type</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Customer</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Amount</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Payment</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.slice(0, 10).map((t, i) => (
                                <tr key={`${t.type}-${t.id}`} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                                    <td style={{ padding: '1rem', fontSize: '0.9rem' }}>{new Date(t.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            fontSize: '0.7rem',
                                            fontWeight: 700,
                                            padding: '0.1rem 0.4rem',
                                            borderRadius: '4px',
                                            backgroundColor: t.type === 'BOOKING' ? 'rgba(64, 196, 255, 0.1)' : 'rgba(255, 171, 0, 0.1)',
                                            color: t.type === 'BOOKING' ? '#40c4ff' : '#ffab00'
                                        }}>{t.type}</span>
                                    </td>
                                    <td style={{ padding: '1rem', fontSize: '0.9rem' }}>{t.customerName || t.userEmail || 'Guest'}</td>
                                    <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 600, color: 'var(--color-gold)' }}>{(t.amount || 0).toLocaleString()} RWF</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            fontSize: '0.8rem',
                                            color: t.paymentStatus === 'PAID' ? '#4CAF50' : '#ffab00'
                                        }}>
                                            {t.paymentStatus || 'PENDING'}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {transactions.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>No recent activity.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            <style>{`
                .page-pad { padding-top: 2rem; padding-bottom: 3rem; }
                .dash-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; }
                .dashboard-title { color: var(--color-gold); font-size: 2.2rem; font-family: var(--font-display); }
                .welcome-msg { color: var(--color-text-muted); }
                
                .status-indicator { display: flex; align-items: center; gap: 0.75rem; background: rgba(34, 197, 94, 0.1); color: #22c55e; padding: 0.5rem 1rem; border-radius: 20px; font-weight: 700; font-size: 0.8rem; }
                .pulse { width: 8px; height: 8px; background: #22c55e; border-radius: 50%; box-shadow: 0 0 0 rgba(34, 197, 94, 0.4); animation: pulse 2s infinite; }
                @keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); } 70% { box-shadow: 0 0 0 10px rgba(34, 197, 94, 0); } 100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); } }

                .stats-strip { display: flex; padding: 1.5rem; margin-bottom: 2.5rem; justify-content: space-around; align-items: center; border: 1px solid rgba(255,255,255,0.05); }
                .stat-box { text-align: center; }
                .stat-box strong { display: block; font-size: 1.8rem; color: var(--color-gold); }
                .stat-box span { font-size: 0.85rem; color: var(--color-text-muted); }
                .divider { width: 1px; height: 40px; background: rgba(0,0,0,0.1); }

                .waiter-nav-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.5rem; }
                .waiter-card { padding: 2rem; text-decoration: none; display: flex; flex-direction: column; align-items: center; text-align: center; transition: all 0.2s; position: relative; }
                .waiter-card:hover { transform: translateY(-5px); border-color: var(--color-gold); }
                .waiter-icon { width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; margin-bottom: 1.5rem; }
                .waiter-card h3 { font-size: 1.25rem; margin-bottom: 0.5rem; }
                .waiter-card p { font-size: 0.85rem; color: var(--color-text-muted); line-height: 1.5; margin-bottom: 1.5rem; }
                .arrow-link { font-size: 0.8rem; color: var(--color-gold); font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
                
                .card-badge { position: absolute; top: 15px; right: 15px; background: #ff5252; color: white; padding: 0.25rem 0.6rem; border-radius: 10px; font-size: 0.75rem; font-weight: 700; box-shadow: 0 2px 10px rgba(255, 82, 82, 0.4); }

                @media (max-width: 600px) {
                    .dash-header { flex-direction: column; gap: 1rem; }
                    .stats-strip { flex-direction: column; gap: 1.5rem; }
                    .divider { display: none; }
                }
            `}</style>
        </div>
    )
}
