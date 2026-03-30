import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { ordersApi, paymentsApi } from '../services/api'

export default function Checkout() {
  const { user } = useAuth()
  const { items, totalPrice, clearCart } = useCart()
  const navigate = useNavigate()
  const [paymentMethod, setPaymentMethod] = useState('CARD')
  const [loading, setLoading] = useState(false)

  if (!user) {
    navigate('/login')
    return null
  }
  if (items.length === 0) {
    navigate('/restaurant')
    return null
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const orderPayload = {
        items: items.map((i) => ({ name: i.name, menuItemId: i.id, quantity: i.quantity, price: i.price })),
        totalAmount: totalPrice,
        paymentMethod,
        paymentStatus: 'PAID'
      }
      const order = await ordersApi.create(orderPayload)
      const orderId = order.id || order.orderId
      await paymentsApi.create({ orderId, amount: totalPrice, method: paymentMethod })
      clearCart()
      toast.success('Order placed! Payment confirmed.')
      navigate('/my-orders')
    } catch (err) {
      toast.error(err.message || 'Order failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem', maxWidth: 560 }}>
      <h1 className="section-title">Checkout</h1>
      <p className="section-subtitle">Order total: RWF {totalPrice}</p>
      <form onSubmit={handlePlaceOrder} className="card" style={{ padding: '1.5rem' }}>
        <div className="form-group">
          <label>Payment method</label>
          <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
            <option value="CARD">Credit / Debit Card</option>
            <option value="MOBILE_MONEY">Mobile Money</option>
          </select>
        </div>
        {paymentMethod === 'CARD' && (
          <>
            <div className="form-group">
              <label>Card number</label>
              <input type="text" placeholder="4242 4242 4242 4242" readOnly style={{ opacity: 0.8 }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Expiry</label>
                <input type="text" placeholder="MM/YY" readOnly style={{ opacity: 0.8 }} />
              </div>
              <div className="form-group">
                <label>CVC</label>
                <input type="text" placeholder="123" readOnly style={{ opacity: 0.8 }} />
              </div>
            </div>
          </>
        )}
        {paymentMethod === 'MOBILE_MONEY' && (
          <div className="form-group">
            <label>Phone number</label>
            <input type="tel" placeholder="+256 700 000 000" />
          </div>
        )}
        <p style={{ marginTop: '1rem', color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
          This is a demo. No real payment is processed.
        </p>
        <button type="submit" className="btn btn-primary btn-block" style={{ marginTop: '1rem' }} disabled={loading}>
          {loading ? 'Placing order…' : 'Place order & pay'}
        </button>
      </form>
    </div>
  )
}
