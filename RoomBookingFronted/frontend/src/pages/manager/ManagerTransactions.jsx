import { useState, useEffect } from 'react'
import { bookingsApi, ordersApi } from '../../services/api'
import toast from 'react-hot-toast'
import { generateReceipt, generateTransactionsReport } from '../../utils/pdfGenerator'
import { printThermalReceipt } from '../../utils/thermalPrinter'
import { useAuth } from '../../context/AuthContext'

export default function ManagerTransactions() {
    const [view, setView] = useState('global') // 'global' or 'personal'
    const [personalTab, setPersonalTab] = useState('bookings') // 'bookings' or 'orders'
    const [globalActivities, setGlobalActivities] = useState([])
    const [myBookings, setMyBookings] = useState([])
    const [myOrders, setMyOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const { user } = useAuth()

    useEffect(() => {
        fetchData()
    }, [view, personalTab])

    const fetchData = async () => {
        setLoading(true)
        try {
            if (view === 'global') {
                const [bookings, orders] = await Promise.all([
                    bookingsApi.all(),
                    ordersApi.all()
                ])
                const combined = [
                    ...bookings.map(b => ({ ...b, type: 'BOOKING', date: b.createdAt || b.checkInDate, amount: b.totalPrice })),
                    ...orders.map(o => ({ ...o, type: 'ORDER', date: o.createdAt, amount: o.totalAmount }))
                ].sort((a, b) => new Date(b.date) - new Date(a.date))
                setGlobalActivities(combined)
            } else {
                if (personalTab === 'bookings') {
                    const bookings = await bookingsApi.myBookings()
                    setMyBookings(bookings.map(b => ({ ...b, type: 'BOOKING', date: b.createdAt || b.checkInDate, amount: b.totalPrice })))
                } else {
                    const orders = await ordersApi.myOrders()
                    setMyOrders(orders.map(o => ({ ...o, type: 'ORDER', date: o.createdAt, amount: o.totalAmount })))
                }
            }
        } catch (err) {
            console.error('Error fetching transactions:', err)
            // toast.error('Failed to load transactions')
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
            toast.success('Payment confirmed successfully')
            fetchData()
        } catch (err) {
            toast.error('Failed to confirm payment')
        }
    }

    const filteredGlobal = globalActivities.filter(a => 
        a.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.id.toString().includes(searchTerm) ||
        a.roomName?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="container page-pad">
            <div className="section-header">
                <div>
                    <h1 className="section-title">Transactions Management</h1>
                    <p className="section-subtitle">Oversee hotel bookings and restaurant orders</p>
                </div>
                <div className="view-tabs">
                    <button className={view === 'global' ? 'active' : ''} onClick={() => setView('global')}>Global View</button>
                    <button className={view === 'personal' ? 'active' : ''} onClick={() => setView('personal')}>My Personal</button>
                </div>
            </div>

            {view === 'global' ? (
                <section className="card transaction-section">
                    <div className="card-header-actions">
                        <h3 className="card-title-alt">System Transactions</h3>
                        <div className="search-box-group" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <div className="search-box">
                                <input 
                                    type="text" 
                                    placeholder="Search guest, email or ID..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <button 
                                className="btn btn-outline" 
                                onClick={() => generateTransactionsReport(filteredGlobal, 'Manager System Activity')}
                                disabled={filteredGlobal.length === 0}
                            >
                                📥 Download PDF Report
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
                                    <th>Guest / Customer</th>
                                    <th>Consumption Details</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading && globalActivities.length === 0 ? (
                                    <tr><td colSpan="7" className="text-center">Loading transactions...</td></tr>
                                ) : (
                                    filteredGlobal.map(a => (
                                        <tr key={`${a.type}-${a.id}`} className="hover-row">
                                            <td className="time-cell">{new Date(a.date).toLocaleString()}</td>
                                            <td><span className={`type-tag ${a.type}`}>{a.type}</span></td>
                                            <td className="id-cell">#{a.id}</td>
                                            <td>
                                                <div className="guest-info">
                                                    <span className="guest-name">{a.customerName || 'Walk-in Guest'}</span>
                                                    <span className="guest-email">{a.userEmail || a.customerEmail || 'No email'}</span>
                                                </div>
                                            </td>
                                            <td className="details-cell">
                                                {a.type === 'BOOKING' ? (
                                                    <div className="booking-info-mini">
                                                        <strong>{a.roomName}</strong>
                                                        <span className="sub-text">{new Date(a.checkInDate).toLocaleDateString()} - {new Date(a.checkOutDate).toLocaleDateString()}</span>
                                                    </div>
                                                ) : (
                                                    <div className="order-info-mini">
                                                        {(a.items || []).map(i => `${i.itemName} (x${i.quantity})`).join(', ') || 'Menu items'}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="amount">{(a.amount || 0).toLocaleString()} RWF</td>
                                            <td><span className={`status-tag ${(a.paymentStatus || a.status || 'PENDING').toLowerCase()}`}>{a.paymentStatus || a.status || 'PENDING'}</span></td>
                                            <td>
                                                <TransactionActions item={a} onConfirm={handleConfirmPayment} />
                                            </td>
                                        </tr>
                                    ))
                                )}
                                {filteredGlobal.length === 0 && !loading && (
                                    <tr><td colSpan="7" className="text-center muted">No matching transactions found</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            ) : (
                <section className="card transaction-section">
                    <div className="sub-tabs-wrapper">
                        <div className="sub-tabs">
                            <button className={personalTab === 'bookings' ? 'active' : ''} onClick={() => setPersonalTab('bookings')}>My Personal Bookings</button>
                            <button className={personalTab === 'orders' ? 'active' : ''} onClick={() => setPersonalTab('orders')}>My Personal Orders</button>
                        </div>
                    </div>

                    <div className="table-wrap">
                        {loading ? (
                            <div className="text-center p-4">Loading your records...</div>
                        ) : personalTab === 'bookings' ? (
                            <table className="report-table">
                                <thead>
                                    <tr>
                                        <th>Check-In</th>
                                        <th>Room Name</th>
                                        <th>Nights/Guests</th>
                                        <th>Status</th>
                                        <th>Total Price</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {myBookings.map(b => (
                                        <tr key={b.id} className="hover-row">
                                            <td>{new Date(b.checkInDate).toLocaleDateString()}</td>
                                            <td className="room-name">{b.roomName}</td>
                                            <td>{b.numberOfGuests} Guests</td>
                                            <td><span className={`status-tag ${b.status?.toLowerCase()}`}>{b.status}</span></td>
                                            <td className="amount">{b.totalPrice.toLocaleString()} RWF</td>
                                            <td>
                                                <TransactionActions item={b} onConfirm={handleConfirmPayment} />
                                            </td>
                                        </tr>
                                    ))}
                                    {myBookings.length === 0 && !loading && (
                                        <tr><td colSpan="6" className="text-center muted">You have no personal room bookings.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        ) : (
                            <table className="report-table">
                                <thead>
                                    <tr>
                                        <th>Date & Time</th>
                                        <th>Order Details</th>
                                        <th>Status</th>
                                        <th>Amount</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {myOrders.map(o => (
                                        <tr key={o.id} className="hover-row">
                                            <td>{new Date(o.createdAt).toLocaleString()}</td>
                                            <td>
                                                <div className="order-items-detail">
                                                    {(o.items || []).map(i => `${i.itemName} (x${i.quantity})`).join(', ') || 'No items'}
                                                </div>
                                            </td>
                                            <td><span className={`status-tag ${o.status?.toLowerCase()}`}>{o.status}</span></td>
                                            <td className="amount">{o.totalAmount.toLocaleString()} RWF</td>
                                            <td>
                                                <TransactionActions item={o} onConfirm={handleConfirmPayment} />
                                            </td>
                                        </tr>
                                    ))}
                                    {myOrders.length === 0 && !loading && (
                                        <tr><td colSpan="5" className="text-center muted">You have no personal restaurant orders.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        )}
                    </div>
                </section>
            )}

            <style>{`
                .page-pad { padding-top: 2rem; padding-bottom: 3rem; }
                .section-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2rem; }
                
                .view-tabs { display: flex; background: var(--color-surface-alt); padding: 0.25rem; border-radius: 10px; border: 1px solid rgba(255,255,255,0.05); }
                .view-tabs button { background: none; border: none; padding: 0.6rem 1.5rem; border-radius: 8px; color: var(--color-text-muted); cursor: pointer; transition: all 0.3s; font-weight: 500; }
                .view-tabs button.active { background: var(--color-gold); color: #000; font-weight: 600; box-shadow: 0 4px 12px rgba(201, 169, 98, 0.2); }
                
                .transaction-section { padding: 1.5rem; }
                .card-header-actions { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; padding-bottom: 1rem; border-bottom: 1px solid rgba(255,255,255,0.05); }
                .card-title-alt { font-family: var(--font-display); color: var(--color-gold); font-size: 1.5rem; margin: 0; }
                
                .search-box input { padding: 0.75rem 1.25rem; border-radius: 50px; border: 1px solid rgba(255,255,255,0.1); background: var(--color-surface-alt); width: 320px; color: var(--color-text); transition: all 0.3s; }
                .search-box input:focus { outline: none; border-color: var(--color-gold); box-shadow: 0 0 0 3px rgba(201, 169, 98, 0.1); }
                
                .sub-tabs-wrapper { margin-bottom: 2rem; border-bottom: 1px solid rgba(255,255,255,0.05); }
                .sub-tabs { display: flex; gap: 2.5rem; }
                .sub-tabs button { background: none; border: none; padding: 1rem 0; color: var(--color-text-muted); cursor: pointer; position: relative; font-size: 1rem; transition: color 0.3s; }
                .sub-tabs button:hover { color: var(--color-text); }
                .sub-tabs button.active { color: var(--color-gold); font-weight: 600; }
                .sub-tabs button.active::after { content: ''; position: absolute; bottom: -1px; left: 0; right: 0; height: 3px; background: var(--color-gold); border-radius: 3px 3px 0 0; }

                .table-wrap { overflow-x: auto; border-radius: 8px; }
                .report-table { width: 100%; border-collapse: collapse; min-width: 800px; }
                .report-table th { padding: 1.25rem 1rem; text-align: left; border-bottom: 2px solid rgba(255,255,255,0.05); color: var(--color-gold); font-size: 0.85rem; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600; }
                .report-table td { padding: 1.25rem 1rem; border-bottom: 1px solid rgba(255,255,255,0.03); vertical-align: middle; }
                .hover-row:hover { background: rgba(255,255,255,0.02); }
                
                .time-cell { font-size: 0.85rem; color: var(--color-text-muted); }
                .id-cell { font-family: monospace; color: var(--color-gold-light); font-weight: 600; }
                
                .guest-info { display: flex; flex-direction: column; }
                .guest-name { font-weight: 600; color: var(--color-text); }
                .guest-email { font-size: 0.8rem; color: var(--color-text-muted); }
                
                .details-cell { max-width: 300px; font-size: 0.85rem; }
                .booking-info-mini, .order-info-mini { display: flex; flex-direction: column; line-height: 1.4; }
                .sub-text { font-size: 0.75rem; color: var(--color-text-muted); }
                
                .order-items-detail { font-size: 0.85rem; color: var(--color-text-muted); line-height: 1.5; }
                
                .amount { font-weight: 700; color: var(--color-text); font-family: var(--font-body); }
                .room-name { font-weight: 600; color: var(--color-gold-light); }
                
                .type-tag { font-size: 0.65rem; padding: 0.25rem 0.6rem; border-radius: 4px; font-weight: 800; letter-spacing: 0.5px; }
                .type-tag.BOOKING { background: rgba(64, 196, 255, 0.15); color: #40c4ff; border: 1px solid rgba(64, 196, 255, 0.2); }
                .type-tag.ORDER { background: rgba(255, 171, 0, 0.15); color: #ffab00; border: 1px solid rgba(255, 171, 0, 0.2); }
                
                .status-tag { font-size: 0.75rem; color: var(--color-text-muted); padding: 0.3rem 0.75rem; background: rgba(255,255,255,0.05); border-radius: 6px; font-weight: 600; display: inline-block; }
                .status-tag.paid, .status-tag.confirmed, .status-tag.checked_in { color: #4CAF50; background: rgba(76, 175, 80, 0.1); border: 1px solid rgba(76, 175, 80, 0.2); }
                .status-tag.pending { color: #ffab00; background: rgba(255, 171, 0, 0.1); border: 1px solid rgba(255, 171, 0, 0.2); }
                
                .actions-cell { display: flex; gap: 0.75rem; }
                .p-4 { padding: 2rem; }
                .text-center { text-align: center; }
                .muted { color: var(--color-text-muted); padding: 2rem; }
            `}</style>
        </div>
    )
}

function TransactionActions({ item, onConfirm }) {
    const isPaid = (item.paymentStatus || item.status) === 'PAID' || item.status === 'CHECKED_IN' || item.status === 'CHECKED_OUT';
    
    return (
        <div className="actions-cell">
            {!isPaid && (
                <button className="btn btn-primary btn-sm" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }} onClick={() => onConfirm(item)}>
                    Confirm Paid
                </button>
            )}
            {isPaid && (
                <>
                    <button className="btn btn-outline btn-sm" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }} onClick={() => generateReceipt(item)}>
                        📥 Receipt
                    </button>
                    <button className="btn btn-primary btn-sm" style={{ background: '#2d5a27', borderColor: '#2d5a27', fontSize: '0.8rem', padding: '0.5rem 1rem' }} onClick={() => printThermalReceipt(item)}>
                        🖨️ Thermal
                    </button>
                </>
            )}
        </div>
    )
}
