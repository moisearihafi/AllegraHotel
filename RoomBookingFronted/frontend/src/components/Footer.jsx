import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="logo">◆ Allegra Hotel</Link>
          <p>Luxury stays and fine dining in the heart of the city.</p>
        </div>
        <div>
          <h4>Quick Links</h4>
          <ul>
            <li><Link to="/rooms">Rooms</Link></li>
            <li><Link to="/restaurant">Restaurant</Link></li>
            <li><Link to="/#contact">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4>Contact</h4>
          <p>Allegra Hotel Avenue, Karuruma</p>
          <p>0791955446</p>
          <p>allegrahotelkigali@gmail.com</p>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
          <p>&copy; {new Date().getFullYear()} Allegra Hotel. All rights reserved.</p>
          <p style={{ fontSize: '0.75rem', fontStyle: 'italic', opacity: 0.7 }}>Developed by TeqRwanda Company</p>
        </div>
      </div>
      <style>{`
        .footer { background: var(--color-surface); margin-top: auto; border-top: 1px solid rgba(255,255,255,0.06); }
        .footer-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2rem; padding: 3rem 1.5rem; }
        .footer h4 { color: var(--color-gold); font-size: 1rem; margin-bottom: 1rem; }
        .footer ul { list-style: none; }
        .footer li { margin-bottom: 0.5rem; }
        .footer p, .footer a { color: var(--color-text-muted); font-size: 0.95rem; }
        .footer-bottom { border-top: 1px solid rgba(255,255,255,0.06); padding: 1rem 1.5rem; }
        .footer-bottom p { color: var(--color-text-muted); font-size: 0.85rem; text-align: center; margin: 0; }
        @media (max-width: 768px) { .footer-grid { grid-template-columns: 1fr; text-align: center; } }
      `}</style>
    </footer>
  )
}
