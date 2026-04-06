import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../services/api'
import toast from 'react-hot-toast'
import jsPDF from 'jspdf'
import 'jspdf-autotable'

const StatCard = ({ title, value, icon, color }) => (
  <div className="card stat-card" style={{ borderLeft: `4px solid ${color}` }}>
    <div className="stat-content">
      <p className="muted">{title}</p>
      <h2>{value}</h2>
    </div>
    <div className="stat-icon" style={{ color }}>{icon}</div>
  </div>
)

export default function AdminDashboard() {
  const [report, setReport] = useState(null)
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [showExpenseModal, setShowExpenseModal] = useState(false)
  const [expenseData, setExpenseData] = useState({ description: '', amount: '', category: 'Operations' })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [rep, act] = await Promise.all([
        adminApi.getFinancialReport(),
        adminApi.getCustomerActivity()
      ])
      setReport(rep)
      setActivities(act)
    } catch (err) {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const handleAddExpense = async (e) => {
    e.preventDefault()
    try {
      await adminApi.addExpense(expenseData)
      toast.success('Expense added')
      setShowExpenseModal(false)
      setExpenseData({ description: '', amount: '', category: 'Operations' })
      fetchData()
    } catch (err) {
      toast.error('Failed to add expense')
    }
  }

  const downloadReport = () => {
    const doc = new jsPDF()
    doc.setFontSize(20)
    doc.text('Hotel Alexa - System Overview Report', 14, 22)
    doc.setFontSize(12)
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 32)

    doc.text('Financial Summary:', 14, 45)
    doc.autoTable({
      startY: 50,
      head: [['Metric', 'Amount (RWF)']],
      body: [
        ['Total Revenue', report.summary.totalRevenue.toLocaleString()],
        ['Total Expenses', report.summary.totalExpenses.toLocaleString()],
        ['Net Profit', report.summary.netProfit.toLocaleString()]
      ]
    })

    doc.addPage()
    doc.text('Recent Customer Activity:', 14, 22)
    doc.autoTable({
      startY: 30,
      head: [['Type', 'Description', 'Amount', 'Date', 'Status']],
      body: activities.map(a => [
        a.type,
        a.type === 'BOOKING' ? `Room ${a.roomId}` : `Order #${a.id}`,
        (a.totalPrice || a.totalAmount || 0).toLocaleString(),
        new Date(a.date).toLocaleDateString(),
        a.status
      ])
    })

    doc.save('alexa_hotel_report.pdf')
  }

  if (loading) return <div className="container page-pad"><p className="muted">Loading dashboard report…</p></div>

  return (
    <div className="container page-pad">
      <header className="admin-header">
        <div>
          <h1 className="section-title">System Overview</h1>
          <p className="section-subtitle">Financials and Activity Monitoring</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-outline" onClick={downloadReport}>📥 Download Report</button>
          <button className="btn btn-primary" onClick={() => setShowExpenseModal(true)}>+ Add Expense</button>
        </div>
      </header>

      <div className="stats-header">
        <StatCard title="Total Revenue" value={`RWF ${report.summary.totalRevenue.toLocaleString()}`} icon="💰" color="#4CAF50" />
        <StatCard title="Total Expenses" value={`RWF ${report.summary.totalExpenses.toLocaleString()}`} icon="📉" color="#F44336" />
        <StatCard title="Net Profit" value={`RWF ${report.summary.netProfit.toLocaleString()}`} icon="📈" color="#2196F3" />
      </div>

      <div className="dashboard-grid">
        <section className="card activity-section">
          <h3>Customer Activity Log</h3>
          <div className="activity-list">
            {activities.length === 0 ? <p className="muted">No recent activity.</p> : activities.map((a, i) => (
              <div key={i} className="activity-item">
                <div className="activity-icon">{a.type === 'BOOKING' ? '🏨' : '🍽️'}</div>
                <div className="activity-info">
                  <h4 style={{ color: 'var(--color-text)' }}>{a.customerName || a.name || a.userEmail || 'Guest'} - {a.type}</h4>
                  <p className="muted" style={{ fontSize: '0.85rem' }}>
                    {a.type === 'BOOKING' ? (
                      <>Room: <strong>{a.roomName}</strong> | Dates: {new Date(a.checkInDate).toLocaleDateString()} - {new Date(a.checkOutDate).toLocaleDateString()}</>
                    ) : (
                      <>Consumed: <strong>{(a.items || []).map(i => `${i.itemName} (x${i.quantity})`).join(', ') || 'Processing items...'}</strong></>
                    )}
                  </p>
                </div>
                <div className="activity-amount">
                  RWF {(a.totalPrice || a.totalAmount || 0).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card quick-links">
          <h3>Management Console</h3>
          <div className="link-grid">
            <Link to="/admin/users" className="admin-link">👥 Staff Management</Link>
            <Link to="/manager/activity" className="admin-link">📊 Performance & Activity Reports (Daily/Weekly/Monthly)</Link>
            <Link to="/admin/rooms" className="admin-link">🏨 Room Inventory</Link>
            <Link to="/admin/menu" className="admin-link">🍽️ Restaurant Menu Management</Link>
            <Link to="/admin/bookings" className="admin-link">📅 Reservations</Link>
            <Link to="/admin/orders" className="admin-link">📦 Order Tracking</Link>
          </div>
        </section>
      </div>

      {showExpenseModal && (
        <div className="modal-overlay">
          <div className="card modal-content">
            <h3>Add New Expense</h3>
            <form onSubmit={handleAddExpense}>
              <div className="form-group">
                <label>Description</label>
                <input type="text" required placeholder="e.g. Electricity Bill" value={expenseData.description} onChange={e => setExpenseData({ ...expenseData, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Amount (RWF)</label>
                <input type="number" required value={expenseData.amount} onChange={e => setExpenseData({ ...expenseData, amount: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select value={expenseData.category} onChange={e => setExpenseData({ ...expenseData, category: e.target.value })}>
                  <option value="Operations">Operations</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Salary">Salary</option>
                  <option value="Supplies">Supplies</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-outline" onClick={() => setShowExpenseModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        .page-pad { padding-top: 2rem; padding-bottom: 3rem; }
        .admin-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; }
        .header-actions { display: flex; gap: 1rem; }
        
        .stats-header { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
        .stat-card { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem; }
        .stat-content h2 { font-size: 1.4rem; margin-top: 0.5rem; color: var(--color-text); }
        .stat-icon { font-size: 2rem; opacity: 0.8; }

        .dashboard-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 1.5rem; }
        .activity-section h3, .quick-links h3 { margin-bottom: 1.5rem; font-size: 1.1rem; color: var(--color-gold); }
        
        .activity-list { display: flex; flex-direction: column; gap: 1rem; max-height: 500px; overflow-y: auto; }
        .activity-item { display: flex; align-items: center; gap: 1rem; padding: 1rem; background: var(--color-surface-alt); border-radius: 8px; border: 1px solid rgba(0,0,0,0.05); }
        .activity-icon { font-size: 1.5rem; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; background: var(--color-bg); border-radius: 50%; border: 1px solid rgba(0,0,0,0.05); }
        .activity-info { flex: 1; }
        .activity-info h4 { font-size: 0.95rem; margin-bottom: 0.2rem; }
        .activity-amount { font-weight: 600; color: var(--color-gold); }

        .link-grid { display: flex; flex-direction: column; gap: 0.75rem; }
        .admin-link { padding: 1rem; background: rgba(212, 175, 55, 0.05); border-radius: 6px; text-decoration: none; color: var(--color-text); display: block; border: 1px solid rgba(212, 175, 55, 0.1); transition: all 0.2s; }
        .admin-link:hover { background: rgba(212, 175, 55, 0.15); border-color: var(--color-gold); transform: translateX(5px); }

        .modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 1000; }
        .modal-content { width: 400px; padding: 2rem; border: 1px solid var(--color-gold); background: var(--color-surface); }
        .form-group { margin-bottom: 1.5rem; }
        .form-group label { display: block; margin-bottom: 0.5rem; color: var(--color-text-muted); }
        .form-group input, .form-group select { width: 100%; padding: 0.75rem; background: var(--color-surface-alt); border: 1px solid rgba(0,0,0,0.1); border-radius: 4px; color: var(--color-text); }
        .form-actions { display: flex; justify-content: flex-end; gap: 1rem; }
      `}</style>
    </div>
  )
}
