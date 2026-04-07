import { useState, useEffect } from 'react'
import { managerApi, bookingsApi, ordersApi, adminApi } from '../../services/api'
import toast from 'react-hot-toast'
import { generateReceipt, generateTransactionsReport } from '../../utils/pdfGenerator'
import { printThermalReceipt } from '../../utils/thermalPrinter'
import { useAuth } from '../../context/AuthContext'
import AnalyticsCharts from '../../components/AnalyticsCharts'
import { TableSkeleton } from '../../components/Skeleton'

export default function ManagerActivity() {
    const [period, setPeriod] = useState('daily')
    const [performance, setPerformance] = useState([])
    const [activities, setActivities] = useState([])
    const [expenses, setExpenses] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const { user } = useAuth()

    useEffect(() => {
        fetchData()
    }, [period])

    const fetchData = async () => {
        setLoading(true)
        try {
            const [perfData, bookings, orders] = await Promise.all([
                managerApi.getStaffPerformance(period),
                bookingsApi.all(),
                ordersApi.all()
            ])

            // Manually aggregate activities
            const combinedLogs = [
                ...bookings.map(b => ({ ...b, type: 'BOOKING', date: b.createdAt || b.checkInDate, amount: b.totalPrice })),
                ...orders.map(o => ({ ...o, type: 'ORDER', date: o.createdAt, amount: o.totalAmount }))
            ].sort((a, b) => new Date(b.date) - new Date(a.date))

            setPerformance(perfData)
            setActivities(combinedLogs)

            // Expenses are stored in localStorage 'expenses'
            const savedExpenses = JSON.parse(localStorage.getItem('expenses') || '[]')
            setExpenses(savedExpenses)

        } catch (err) {
            console.error('ManagerActivity: Error fetching data', err)
            toast.error('Failed to load activity data')
        } finally {
            setLoading(false)
        }
    }

    const handleConfirmPayment = async (item) => {
        try {
            if (item.type === 'BOOKING') {
                await bookingsApi.updateStatus(item.id, null, 'PAID', user.id)
            } else {
                await ordersApi.updateStatus(item.id, null, 'PAID', user.id)
            }
            toast.success('Transaction updated successfully')
            fetchData()
        } catch (err) {
            toast.error('Failed to update status')
        }
    }

    if (loading) {
        return (
            <div className="container animate-in" style={{ paddingTop: '2rem' }}>
                <TableSkeleton rows={15} />
            </div>
        )
    }

    return (
        <div className="container animate-in">
            <div className="section-header glass-card" style={{ padding: '1.5rem', borderRadius: 'var(--radius)', marginBottom: '2.5rem' }}>
                <div>
                    <h2 className="gold-gradient-text" style={{ fontSize: '1.8rem', margin: 0 }}>Activity Reports</h2>
                    <p className="muted" style={{ fontSize: '0.9rem' }}>Real-time staff performance and logistics</p>
                </div>
                <div className="period-tabs">
                    <button className={period === 'daily' ? 'active' : ''} onClick={() => setPeriod('daily')}>Daily</button>
                    <button className={period === 'weekly' ? 'active' : ''} onClick={() => setPeriod('weekly')}>Weekly</button>
                    <button className={period === 'monthly' ? 'active' : ''} onClick={() => setPeriod('monthly')}>Monthly</button>
                </div>
            </div>

            <AnalyticsCharts activities={activities} />

            <div className="reports-grid">
                <section className="report-card card">
                    <h3>Staff Performance ({period})</h3>
                    <div className="table-wrap">
                        <table className="report-table">
                            <thead>
                                <tr>
                                    <th>Staff Name</th>
                                    <th>Role</th>
                                    <th>Served</th>
                                    <th>Revenue Generated</th>
                                </tr>
                            </thead>
                            <tbody>
                                {performance.map(s => (
                                    <tr key={s.id}>
                                        <td><strong>{s.name}</strong></td>
                                        <td><span className="role-tag">{s.role}</span></td>
                                        <td>{s.customersServed}</td>
                                        <td className="amount">{s.totalRevenue} RWF</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="report-card card">
                    <h3>Recent Business Expenses</h3>
                    <div className="table-wrap">
                        <table className="report-table">
                            <thead>
                                <tr>
                                    <th>Category</th>
                                    <th>Description</th>
                                    <th>Date</th>
                                    <th>Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                {expenses.slice().reverse().slice(0, 5).map(e => (
                                    <tr key={e.id}>
                                        <td>{e.category}</td>
                                        <td>{e.description}</td>
                                        <td>{new Date(e.createdAt).toLocaleDateString()}</td>
                                        <td className="amount danger">{e.amount} RWF</td>
                                    </tr>
                                ))}
                                {expenses.length === 0 && (
                                    <tr><td colSpan="4" className="muted">No expenses recorded.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

                <section className="report-card card full-width">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <h3>Customer Activity Log (Bookings & Orders)</h3>
                        <div className="search-box-group" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <div className="search-box">
                                <input 
                                    type="text" 
                                    placeholder="Search by customer name, email or ID..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{
                                        padding: '0.5rem 1rem',
                                        borderRadius: '20px',
                                        border: '1px solid rgba(0,0,0,0.1)',
                                        background: 'var(--color-surface-alt)',
                                        color: 'var(--color-text)',
                                        width: '300px'
                                    }}
                                />
                            </div>
                            <button 
                                className="btn btn-outline btn-sm" 
                                onClick={() => {
                                    const filtered = activities.filter(a => 
                                        (a.customerName || a.userEmail || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                        a.id.toString().includes(searchTerm)
                                    );
                                    generateTransactionsReport(filtered, `Manager Activity (${period})`);
                                }}
                                disabled={activities.length === 0}
                            >
                                📥 Download Report
                            </button>
                        </div>
                    </div>
                    <div className="table-wrap">
                        <table className="report-table">
                            <thead>
                                <tr>
                                    <th>Time</th>
                                    <th>Type</th>
                                    <th>ID</th>
                                    <th>Customer</th>
                                    <th>Details / Consumption</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {activities.filter(a => 
                                    (a.customerName || a.userEmail || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    a.id.toString().includes(searchTerm)
                                ).slice(0, 30).map(a => (
                                    <tr key={`${a.type}-${a.id}`}>
                                        <td>{new Date(a.date).toLocaleString()}</td>
                                        <td><span className={`type-tag ${a.type}`}>{a.type}</span></td>
                                        <td>#{a.id}</td>
                                        <td>
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <strong>{a.customerName || 'Guest'}</strong>
                                                <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{a.userEmail || a.customerEmail || 'No email'}</span>
                                            </div>
                                        </td>
                                        <td>
                                            {a.type === 'BOOKING' ? (
                                                <span style={{ fontSize: '0.9rem' }}>
                                                    <strong>{a.roomName || 'Room'}</strong>
                                                </span>
                                            ) : (
                                                <span style={{ fontSize: '0.85rem' }}>
                                                    {(a.items || []).map(i => `${i.itemName} (x${i.quantity})`).join(', ') || 'Processing items...'}
                                                </span>
                                            )}
                                        </td>
                                        <td className="amount">{(a.amount || a.totalAmount || a.totalPrice || 0).toLocaleString()} RWF</td>
                                        <td><span className={`status-tag ${a.paymentStatus?.toLowerCase() || a.status?.toLowerCase()}`}>{a.paymentStatus || a.status || 'PENDING'}</span></td>
                                        <td>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                {(a.paymentStatus || a.status) !== 'PAID' ? (
                                                    <button className="btn btn-primary btn-sm" onClick={() => handleConfirmPayment(a)}>
                                                        Confirm Paid
                                                    </button>
                                                ) : (
                                                    <>
                                                        <button className="btn btn-outline btn-sm" onClick={() => generateReceipt(a)}>
                                                            📥 Receipt
                                                        </button>
                                                        <button className="btn btn-primary btn-sm" onClick={() => printThermalReceipt(a)} style={{ background: '#2d5a27', borderColor: '#2d5a27' }}>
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
                    </div>
                </section>
            </div>

            <style>{`
        .page-pad { padding-top: 2rem; padding-bottom: 3rem; }
        .section-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2rem; }
        
        .period-tabs { display: flex; background: var(--color-surface-alt); padding: 0.25rem; border-radius: 8px; }
        .period-tabs button { background: none; border: none; padding: 0.5rem 1.25rem; border-radius: 6px; color: var(--color-text-muted); cursor: pointer; transition: all 0.2s; }
        .period-tabs button.active { background: var(--color-gold); color: var(--color-bg); font-weight: 600; }
        
        .reports-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
        .report-card { padding: 1.5rem; }
        .report-card h3 { margin-bottom: 1.5rem; font-family: var(--font-display); color: var(--color-gold); }
        .full-width { grid-column: 1 / -1; }
        
        .table-wrap { overflow-x: auto; background: var(--color-surface); border-radius: 8px; border: 1px solid rgba(0,0,0,0.05); padding: 1rem; }
        .report-table { width: 100%; border-collapse: collapse; }
        .report-table th, .report-table td { padding: 0.75rem 0.5rem; text-align: left; border-bottom: 1px solid rgba(0,0,0,0.05); font-size: 0.9rem; }
        .report-table th { color: var(--color-text-muted); font-weight: 500; border-bottom-width: 2px; }
        
        .amount { font-weight: 600; text-align: right !important; }
        .amount.danger { color: #ff5252; }
        
        .role-tag { font-size: 0.7rem; background: rgba(212,175,55,0.1); color: var(--color-gold); padding: 0.1rem 0.4rem; border-radius: 4px; }
        .type-tag { font-size: 0.7rem; padding: 0.1rem 0.4rem; border-radius: 4px; font-weight: 600; }
        .type-tag.BOOKING { background: rgba(64, 196, 255, 0.1); color: #40c4ff; }
        .type-tag.ORDER { background: rgba(255, 171, 0, 0.1); color: #ffab00; }
        
        .status-tag { font-size: 0.75rem; color: var(--color-text-muted); }
        .status-tag.confirmed, .status-tag.paid { color: #4CAF50; }
        .status-tag.pending { color: #ffab00; }
        
        @media (max-width: 992px) {
          .reports-grid { grid-template-columns: 1fr; }
        }
      `}</style>
        </div>
    )
}
