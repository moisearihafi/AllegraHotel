import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { managerApi, adminApi, bookingsApi, ordersApi } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import AnalyticsCharts from '../../components/AnalyticsCharts'
import { StatCardSkeleton, TableSkeleton } from '../../components/Skeleton'

export default function ManagerDashboard() {
    const [stats, setStats] = useState({ daily: 0, monthly: 0, staffCount: 0, totalBookings: 0, totalOrders: 0 })
    const [activities, setActivities] = useState([])
    const [loading, setLoading] = useState(true)
    const [showExpenseModal, setShowExpenseModal] = useState(false)
    const [expenseData, setExpenseData] = useState({ description: '', amount: '', category: 'Supplies' })
    const { user } = useAuth()

    useEffect(() => {
        fetchSummary()
    }, [])

    const fetchSummary = async () => {
        try {
            // Instead of restricted adminApi, we fetch all bookings and orders and aggregate manually
            const [bookings, orders] = await Promise.all([
                bookingsApi.all(),
                ordersApi.all()
            ])

            const now = new Date()
            const todayStr = now.toDateString()
            const thisMonth = now.getMonth()
            const thisYear = now.getFullYear()

            // Daily Revenue (from both bookings and orders)
            const dailyRevenue = [
                ...bookings.filter(b => new Date(b.createdAt || b.checkInDate).toDateString() === todayStr)
                    .map(b => Number(b.totalPrice || 0)),
                ...orders.filter(o => new Date(o.createdAt).toDateString() === todayStr)
                    .map(o => Number(o.totalAmount || 0))
            ].reduce((sum, val) => sum + val, 0)

            // Monthly Revenue
            const monthlyRevenue = [
                ...bookings.filter(b => {
                    const d = new Date(b.createdAt || b.checkInDate)
                    return d.getMonth() === thisMonth && d.getFullYear() === thisYear
                }).map(b => Number(b.totalPrice || 0)),
                ...orders.filter(o => {
                    const d = new Date(o.createdAt)
                    return d.getMonth() === thisMonth && d.getFullYear() === thisYear
                }).map(o => Number(o.totalAmount || 0))
            ].reduce((sum, val) => sum + val, 0)

            // Reconstruct activities log for charts
            const combinedActivities = [
                ...bookings.map(b => ({ 
                    type: 'BOOKING', 
                    id: b.id, 
                    date: b.createdAt || b.checkInDate, 
                    amount: Number(b.totalPrice || 0),
                    status: b.status || 'Confirmed'
                })),
                ...orders.map(o => ({ 
                    type: 'ORDER', 
                    id: o.id, 
                    date: o.createdAt, 
                    amount: Number(o.totalAmount || 0),
                    status: o.status || 'Paid'
                }))
            ].sort((a, b) => new Date(b.date) - new Date(a.date))

            setActivities(combinedActivities)
            
            setStats({
                daily: dailyRevenue,
                monthly: monthlyRevenue,
                staffCount: 0,
                totalBookings: bookings.length,
                totalOrders: orders.length
            })
        } catch (err) {
            console.error('ManagerDashboard: Error fetching summary', err)
        } finally {
            setLoading(false)
        }
    }

    const handleAddExpense = async (e) => {
        e.preventDefault()
        try {
            await managerApi.addExpense({
                ...expenseData,
                amount: Number(expenseData.amount)
            })
            toast.success('Expense recorded successfully')
            setShowExpenseModal(false)
            setExpenseData({ description: '', amount: '', category: 'Supplies' })
            fetchSummary()
        } catch (err) {
            toast.error('Failed to add expense')
        }
    }

    const downloadAllReports = async () => {
        if (user?.role !== 'ADMIN' && user?.role !== 'MANAGER') {
            return toast.error('Only administrators and managers can generate comprehensive reports.')
        }
        
        const getArray = (data) => Array.isArray(data) ? data : (data?.content || data?.bookings || data?.orders || []);
        const toastId = toast.loading('Generating comprehensive report...')

        try {
            // Safe data fetching
            let performanceDataMonthly = []
            let performanceDataDaily = []
            try {
                const [perfMonthly, perfDaily] = await Promise.all([
                    managerApi.getStaffPerformance('monthly'),
                    managerApi.getStaffPerformance('daily')
                ])
                performanceDataMonthly = getArray(perfMonthly)
                performanceDataDaily = getArray(perfDaily)
            } catch (pErr) {
                console.warn('ManagerDashboard: Staff performance data restricted or unavailable.', pErr)
            }

            const [bookingsResponse, ordersResponse] = await Promise.all([
                bookingsApi.all(),
                ordersApi.all()
            ])

            const bookings = getArray(bookingsResponse)
            const orders = getArray(ordersResponse)

            // 1. Reconstruct activities log
            const activities = [
                ...bookings.map(b => ({ 
                    type: 'Booking', 
                    id: b.id, 
                    date: b.createdAt || b.checkInDate, 
                    amount: Number(b.totalPrice || 0),
                    status: b.status || 'Confirmed'
                })),
                ...orders.map(o => ({ 
                    type: 'Order', 
                    id: o.id, 
                    date: o.createdAt, 
                    amount: Number(o.totalAmount || 0),
                    status: o.status || 'Paid'
                }))
            ].sort((a, b) => new Date(b.date) - new Date(a.date))

            // 2. Financial Summary calculation
            const totalRevenue = activities
                .filter(a => ['PAID', 'Confirmed', 'Checked-in', 'Checked-out'].includes(a.status?.toUpperCase()))
                .reduce((sum, a) => sum + a.amount, 0)
            
            const localExpenses = JSON.parse(localStorage.getItem('expenses') || '[]')
            const expensesArray = Array.isArray(localExpenses) ? localExpenses : []
            const totalExpensesSum = expensesArray.reduce((sum, e) => sum + Number(e.amount || 0), 0)
            const netProfit = totalRevenue - totalExpensesSum

            const doc = new jsPDF()

            // Header
            doc.setFontSize(22)
            doc.setTextColor(212, 175, 55)
            doc.text('Allegra Hotel - Management Report', 14, 20)
            doc.setFontSize(12)
            doc.setTextColor(100)
            doc.text(`Generated by: ${user.name} (${user.role})`, 14, 30)
            doc.text(`Date: ${new Date().toLocaleString()}`, 14, 37)

            // 1. Financial Summary
            doc.setFontSize(16)
            doc.setTextColor(0)
            doc.text('Financial Summary', 14, 50)
            autoTable(doc, {
                startY: 55,
                head: [['Category', 'Total Amount (RWF)']],
                body: [
                    ['Total Revenue (Bookings + Orders)', (totalRevenue || 0).toLocaleString()],
                    ['Total Expenses', (totalExpensesSum || 0).toLocaleString()],
                    ['Net Profit', (netProfit || 0).toLocaleString()],
                ],
                theme: 'striped',
                headStyles: { fillColor: [212, 175, 55] }
            })

            // 2. Staff Performance (Daily)
            if (performanceDataDaily && performanceDataDaily.length > 0) {
                doc.setFontSize(16)
                doc.setTextColor(0)
                doc.text('Staff Performance (Daily Summary)', 14, doc.lastAutoTable.finalY + 15)
                autoTable(doc, {
                    startY: doc.lastAutoTable.finalY + 20,
                    head: [['Staff Name', 'Role', 'Served (Today)', 'Revenue (Today)']],
                    body: performanceDataDaily.map(s => [
                        s.name || 'Unknown', 
                        s.role || 'Staff', 
                        s.customersServed || 0, 
                        (s.totalRevenue || 0).toLocaleString() + ' RWF'
                    ]),
                    headStyles: { fillColor: [76, 175, 80] } // Green for daily
                })
            }

            // 2b. Staff Performance (Monthly)
            if (performanceDataMonthly && performanceDataMonthly.length > 0) {
                doc.setFontSize(16)
                doc.setTextColor(0)
                doc.text('Staff Performance (Monthly Summary)', 14, doc.lastAutoTable.finalY + 15)
                autoTable(doc, {
                    startY: doc.lastAutoTable.finalY + 20,
                    head: [['Staff Name', 'Role', 'Served (Month)', 'Revenue (Month)']],
                    body: performanceDataMonthly.map(s => [
                        s.name || 'Unknown', 
                        s.role || 'Staff', 
                        s.customersServed || 0, 
                        (s.totalRevenue || 0).toLocaleString() + ' RWF'
                    ]),
                    headStyles: { fillColor: [212, 175, 55] }
                })
            } else {
                doc.setFontSize(12)
                doc.setTextColor(100)
                doc.text('Staff performance data not available in this report.', 14, (doc.lastAutoTable?.finalY || 100) + 15)
            }

            // 2c. Detailed Staff-Customer Breakdown
            if (performanceDataMonthly && performanceDataMonthly.length > 0) {
                doc.addPage()
                doc.setFontSize(18)
                doc.setTextColor(212, 175, 55)
                doc.text('Detailed Staff-Customer Breakdown', 14, 20)
                doc.setFontSize(10)
                doc.setTextColor(100)
                doc.text('A breakdown of transactions handled by each staff member in the current monthly period.', 14, 28)

                let currentY = 35
                for (const staff of performanceDataMonthly) {
                    const staffBookings = bookings.filter(b => b.cashierId === staff.id)
                    const staffOrders = orders.filter(o => o.cashierId === staff.id)
                    
                    const staffTransactions = [
                        ...staffBookings.map(b => ({
                            customer: b.customerName || 'Guest',
                            type: 'Hotel Booking',
                            date: new Date(b.createdAt || b.checkInDate).toLocaleDateString(),
                            amount: (b.totalPrice || 0).toLocaleString() + ' RWF'
                        })),
                        ...staffOrders.map(o => ({
                            customer: o.customerName || 'Guest',
                            type: 'Restaurant Order',
                            date: new Date(o.createdAt).toLocaleDateString(),
                            amount: (o.totalAmount || 0).toLocaleString() + ' RWF'
                        }))
                    ]

                    if (staffTransactions.length > 0) {
                        if (currentY > 240) { doc.addPage(); currentY = 20; }
                        
                        doc.setFontSize(14)
                        doc.setTextColor(0)
                        doc.text(`Staff: ${staff.name} (${staff.role})`, 14, currentY)
                        
                        autoTable(doc, {
                            startY: currentY + 5,
                            head: [['Customer', 'Transaction Type', 'Date', 'Amount']],
                            body: staffTransactions.map(t => [t.customer, t.type, t.date, t.amount]),
                            headStyles: { fillColor: [80, 80, 80] },
                            margin: { left: 14, right: 14 }
                        })
                        
                        currentY = doc.lastAutoTable.finalY + 15
                    }
                }
            }

            // 3. Recent Customer Activity
            doc.addPage()
            doc.setFontSize(16)
            doc.setTextColor(0)
            doc.text('Customer Activity Log (Bookings & Orders)', 14, 20)
            autoTable(doc, {
                startY: 25,
                head: [['Type', 'ID', 'Date/Time', 'Amount', 'Status']],
                body: activities.slice(0, 30).map(a => [
                    a.type,
                    '#' + a.id,
                    new Date(a.date).toLocaleString(),
                    (a.amount || 0).toLocaleString() + ' RWF',
                    a.status || 'Pending'
                ]),
                headStyles: { fillColor: [64, 196, 255] }
            })

            // 4. Expense List
            doc.text('Recent Business Expenses', 14, (doc.lastAutoTable?.finalY || 20) + 15)
            autoTable(doc, {
                startY: (doc.lastAutoTable?.finalY || 20) + 20,
                head: [['Category', 'Description', 'Date', 'Amount']],
                body: expensesArray.slice().reverse().slice(0, 15).map(e => [
                    e.category || 'Other',
                    e.description || 'No description',
                    new Date(e.createdAt || Date.now()).toLocaleDateString(),
                    (e.amount || 0).toLocaleString() + ' RWF'
                ]),
                headStyles: { fillColor: [255, 82, 82] }
            })

            doc.save(`Allegra_Hotel_Report_${new Date().getTime()}.pdf`)
            toast.success('Report downloaded successfully', { id: toastId })
        } catch (err) {
            console.error('ManagerDashboard: Critical Report Generation Error:', err)
            toast.error(`Report failed: ${err.message || 'Unknown Error'}. See console for details.`, { id: toastId })
        }
    }

    const navItems = [
        { title: 'Staff Management', icon: '👥', desc: 'Create and manage waiters and cashiers.', path: '/manager/staff', color: '#ffd700' },
        { title: 'Menu Management', icon: '🍽️', desc: 'Add or update hotel dishes and drinks.', path: '/manager/menu', color: '#ffab00' },
        { title: 'Reservations', icon: '🏨', desc: 'View all room bookings and reservation reports.', path: '/manager/bookings', color: '#6fb1fc' },
        { title: 'Order Tracking', icon: '🧾', desc: 'Monitor restaurant orders and print receipts.', path: '/manager/orders', color: '#ec407a' },
        { title: 'Transaction Management', icon: '💰', desc: 'Confirm payments and view all bookings/orders.', path: '/manager/transactions', color: '#4caf50' },
        { title: 'Activity Reports', icon: '📊', desc: 'View performance and business expenses.', path: '/manager/activity', color: '#40c4ff' }
    ]

    if (loading) {
        return (
            <div className="container animate-in" style={{ paddingTop: '2rem' }}>
                <div className="summary-grid">
                    <StatCardSkeleton />
                    <StatCardSkeleton />
                    <StatCardSkeleton />
                </div>
                <div style={{ marginTop: '2rem' }}>
                    <TableSkeleton rows={10} />
                </div>
            </div>
        )
    }

    return (
        <div className="container animate-in">
            <header className="dash-header glass-card" style={{ padding: '1.5rem', borderRadius: 'var(--radius)', marginBottom: '2.5rem' }}>
                <div>
                    <h2 className="gold-gradient-text" style={{ fontSize: '1.8rem', margin: 0 }}>Manager Dashboard</h2>
                    <p className="muted" style={{ fontSize: '0.9rem' }}>Welcome back, <span style={{ color: 'var(--color-gold)' }}>{user?.name}</span></p>
                </div>
                <div className="header-btns">
                    <button className="btn btn-outline" onClick={downloadAllReports}>📥 Export All Reports</button>
                    <button className="btn btn-primary" onClick={() => setShowExpenseModal(true)}>+ Record Expense</button>
                </div>
            </header>

            <section className="summary-grid">
                <div className="summary-card glass-card animate-in" style={{ borderLeft: '4px solid var(--color-gold)' }}>
                    <span className="card-lbl">Today's Revenue</span>
                    <div className="card-val" style={{ color: 'var(--color-gold)' }}>{stats.daily.toLocaleString()} RWF</div>
                    <span className="live-badge">
                        <span className="pulsing-dot"></span>
                        Live tracking
                    </span>
                </div>
                <div className="summary-card">
                    <span className="card-lbl">Monthly Revenue</span>
                    <div className="card-val">{stats.monthly.toLocaleString()} RWF</div>
                    <span className="card-sub">Current period</span>
                </div>
                <div className="summary-card gold-border">
                    <span className="card-lbl">Total Transactions</span>
                    <div className="card-val">{stats.totalBookings + stats.totalOrders}</div>
                    <span className="card-sub">{stats.totalBookings} Bookings, {stats.totalOrders} Orders</span>
                </div>
            </section>

            <AnalyticsCharts activities={activities} />

            <h3 className="section-subtitle-dash">Management Controls</h3>
            <div className="nav-grid">
                {navItems.map((item, i) => (
                    <Link to={item.path} key={i} className="nav-card card">
                        <div className="nav-icon" style={{ backgroundColor: item.color + '22', color: item.color }}>{item.icon}</div>
                        <div className="nav-info">
                            <h4>{item.title}</h4>
                            <p>{item.desc}</p>
                        </div>
                        <span className="nav-arrow">→</span>
                    </Link>
                ))}
            </div>

            {showExpenseModal && (
                <div className="modal-overlay">
                    <div className="modal-content card slide-up">
                        <div className="modal-header">
                            <h3>Record New Expense</h3>
                            <button className="close-btn" onClick={() => setShowExpenseModal(false)}>&times;</button>
                        </div>
                        <form onSubmit={handleAddExpense}>
                            <div className="form-group">
                                <label>Expense Category</label>
                                <select
                                    value={expenseData.category}
                                    onChange={e => setExpenseData({ ...expenseData, category: e.target.value })}
                                >
                                    <option value="Supplies">Supplies (Food/Drinks)</option>
                                    <option value="Maintenance">Maintenance</option>
                                    <option value="Utilities">Utilities (Water/Electric)</option>
                                    <option value="Operations">Operations</option>
                                    <option value="Salary">Staff Salary</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Monthly vegetable supply"
                                    value={expenseData.description}
                                    onChange={e => setExpenseData({ ...expenseData, description: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Amount (RWF)</label>
                                <input
                                    type="number"
                                    required
                                    placeholder="0"
                                    value={expenseData.amount}
                                    onChange={e => setExpenseData({ ...expenseData, amount: e.target.value })}
                                />
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-outline" onClick={() => setShowExpenseModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Record Expense</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .page-pad { padding-top: 2rem; padding-bottom: 3rem; }
                .dash-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2.5rem; }
                .dashboard-title { color: var(--color-gold); font-size: 2.5rem; font-family: var(--font-display); margin-bottom: 0.25rem; }
                .header-btns { display: flex; gap: 1rem; }
                
                .summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; margin-bottom: 3rem; }
                .summary-card { background: var(--color-surface); padding: 1.5rem; border-radius: 16px; border: 1px solid rgba(0,0,0,0.05); }
                .gold-border { border-color: var(--color-gold); }
                .card-lbl { color: var(--color-text-muted); font-size: 0.85rem; display: block; margin-bottom: 0.5rem; }
                .card-val { font-size: 1.8rem; font-weight: 700; color: var(--color-text); margin-bottom: 0.25rem; }
                .card-sub { font-size: 0.75rem; color: var(--color-text-muted); }
                .card-sub.success { color: #4CAF50; font-weight: 600; }

                .nav-grid { display: flex; flex-direction: column; gap: 1rem; }
                .nav-card { display: flex; align-items: center; padding: 1.5rem; transition: transform 0.2s, border-color 0.2s; text-decoration: none; position: relative; }
                .nav-card:hover { transform: translateX(8px); border-color: var(--color-gold); }
                .nav-icon { width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; margin-right: 1.5rem; }
                .nav-info { flex: 1; }
                .nav-info h4 { font-size: 1.1rem; color: var(--color-text); margin-bottom: 0.25rem; }
                .nav-info p { font-size: 0.85rem; color: var(--color-text-muted); }
                .nav-arrow { font-size: 1.25rem; color: var(--color-gold); opacity: 0; transition: opacity 0.2s; }
                .nav-card:hover .nav-arrow { opacity: 1; }
                
                .section-subtitle-dash { margin-bottom: 1.5rem; color: var(--color-text-muted); font-size: 0.9rem; text-transform: uppercase; letter-spacing: 2px; }

                /* Modal Styles */
                .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.85); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 1rem; backdrop-filter: blur(4px); }
                .modal-content { max-width: 450px; width: 100%; padding: 2.5rem; position: relative; border: 1px solid rgba(212,175,55,0.2); }
                .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
                .modal-header h3 { color: var(--color-gold); font-family: var(--font-display); font-size: 1.5rem; }
                .close-btn { background: none; border: none; font-size: 2rem; color: var(--color-text-muted); cursor: pointer; }
                .modal-footer { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 2.5rem; }
                
                .form-group label { display: block; margin-bottom: 0.5rem; font-size: 0.9rem; color: var(--color-text-muted); }
                .form-group input, .form-group select { width: 100%; padding: 0.85rem; background: var(--color-surface-alt); border: 1px solid rgba(0,0,0,0.1); border-radius: 8px; color: var(--color-text); margin-bottom: 1.25rem; transition: border-color 0.2s; }
                .form-group input:focus, .form-group select:focus { border-color: var(--color-gold); outline: none; }

                .slide-up { animation: slideUp 0.3s ease-out; }
                @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }

                @media (max-width: 768px) {
                    .summary-grid { grid-template-columns: 1fr; }
                    .dash-header { flex-direction: column; gap: 1.5rem; align-items: stretch; }
                    .header-btns { flex-direction: column; }
                }
            `}</style>
        </div>
    )
}
