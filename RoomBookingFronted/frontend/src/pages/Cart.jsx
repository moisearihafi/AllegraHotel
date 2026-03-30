import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function Cart() {
  const { items, updateQuantity, removeItem, totalPrice, totalItems } = useCart()

  if (totalItems === 0) {
    return (
      <div className="container" style={{ padding: '3rem', textAlign: 'center' }}>
        <h1 className="section-title">Your Cart</h1>
        <p className="muted">Cart is empty.</p>
        <Link to="/restaurant" className="btn btn-primary" style={{ marginTop: '1rem' }}>Browse Menu</Link>
      </div>
    )
  }

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem' }}>
      <h1 className="section-title">Your Cart</h1>
      <div className="cart-list">
        {items.map((item) => (
          <div key={item.id} className="card cart-item">
            <div className="cart-item-image" style={{ backgroundImage: `url(${item.imageUrl || item.image || ''})` }} />
            <div className="cart-item-info">
              <h3>{item.name}</h3>
              <p className="price">RWF {item.price} each</p>
              <div className="cart-qty">
                <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                <span>{item.quantity}</span>
                <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
              </div>
            </div>
            <div className="cart-item-total">
              <p>RWF {item.price * item.quantity}</p>
              <button type="button" className="btn-link" onClick={() => removeItem(item.id)}>Remove</button>
            </div>
          </div>
        ))}
      </div>
      <div className="cart-footer">
        <p className="total">Total: <strong>RWF {totalPrice}</strong></p>
        <Link to="/checkout" className="btn btn-primary">Proceed to Checkout</Link>
      </div>
      <style>{`
        .cart-list { display: flex; flex-direction: column; gap: 1rem; margin-bottom: 2rem; }
        .cart-item { display: flex; align-items: center; gap: 1rem; padding: 1rem; flex-wrap: wrap; }
        .cart-item-image { width: 80px; height: 80px; background-size: cover; background-position: center; border-radius: var(--radius-sm); background-color: var(--color-surface-alt); }
        .cart-item-info { flex: 1; min-width: 150px; }
        .cart-item-info h3 { font-size: 1.1rem; margin-bottom: 0.25rem; }
        .cart-qty { display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem; }
        .cart-qty button { width: 32px; height: 32px; border: 1px solid rgba(255,255,255,0.2); background: var(--color-surface-alt); color: var(--color-text); border-radius: var(--radius-sm); }
        .cart-item-total { text-align: right; }
        .cart-item-total .btn-link { background: none; border: none; color: var(--color-error); font-size: 0.9rem; padding: 0; }
        .cart-footer { max-width: 400px; margin-left: auto; }
        .cart-footer .total { font-size: 1.25rem; margin-bottom: 1rem; }
      `}</style>
    </div>
  )
}
