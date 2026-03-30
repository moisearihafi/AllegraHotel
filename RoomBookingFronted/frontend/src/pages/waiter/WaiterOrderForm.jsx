import { useState, useEffect } from 'react'
import { menuApi, roomsApi, bookingsApi, ordersApi } from '../../services/api'
import toast from 'react-hot-toast'

export default function WaiterOrderForm() {
    const [type, setType] = useState('ORDER') // ORDER or BOOKING
    const [menuItems, setMenuItems] = useState([])
    const [rooms, setRooms] = useState([])
    const [loading, setLoading] = useState(true)

    const [guestData, setGuestData] = useState({ name: '', email: 'guest@hotel.com', phone: '' })
    const [orderItems, setOrderItems] = useState([])
    const [selectedRoom, setSelectedRoom] = useState(null)
    const [bookingDates, setBookingDates] = useState({ checkIn: '', checkOut: '' })

    useEffect(() => {
        const load = async () => {
            try {
                const [m, r] = await Promise.all([menuApi.all(), roomsApi.list()])
                setMenuItems(m)
                setRooms(r.filter(room => room.available))
            } catch (err) {
                toast.error('Failed to load data')
            } finally {
                setLoading(false)
            }
        }
        load()
    }, [])

    const handleAddToOrder = (item) => {
        setOrderItems([...orderItems, { ...item, quantity: 1 }])
        toast.success(`${item.name} added`)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!guestData.name) return toast.error('Please enter guest name')

        try {
            if (type === 'ORDER') {
                if (orderItems.length === 0) return toast.error('Add items to order')
                await ordersApi.create({
                    customerName: guestData.name,
                    userEmail: guestData.email,
                    items: orderItems,
                    totalAmount: orderItems.reduce((sum, i) => sum + i.price, 0),
                    paymentStatus: 'PENDING',
                    status: 'PREPARING'
                })
                toast.success('Order placed for guest! Proceed to cashier for payment.')
            } else {
                if (!selectedRoom) return toast.error('Select a room')
                await bookingsApi.create({
                    customerName: guestData.name,
                    userEmail: guestData.email,
                    roomId: selectedRoom.id,
                    roomName: selectedRoom.name,
                    checkInDate: bookingDates.checkIn,
                    checkOutDate: bookingDates.checkOut,
                    totalPrice: selectedRoom.pricePerNight, // simplified
                    paymentStatus: 'PENDING'
                })
                toast.success('Booking placed! Guest should pay at the counter.')
            }
            // Reset
            setOrderItems([])
            setSelectedRoom(null)
            setGuestData({ name: '', email: 'guest@hotel.com', phone: '' })
        } catch (err) {
            toast.error('Transaction failed')
        }
    }

    return (
        <div className="container page-pad">
            <div className="section-header">
                <div>
                    <h1 className="section-title">Assisted Service</h1>
                    <p className="section-subtitle">Place orders or bookings for guests at the hotel</p>
                </div>
                <div className="type-toggle">
                    <button className={type === 'ORDER' ? 'active' : ''} onClick={() => setType('ORDER')}>🍽️ Restaurant Order</button>
                    <button className={type === 'BOOKING' ? 'active' : ''} onClick={() => setType('BOOKING')}>🏨 Room Booking</button>
                </div>
            </div>

            <div className="service-grid">
                <form onSubmit={handleSubmit} className="guest-form card">
                    <h3>Guest Information</h3>
                    <div className="form-group">
                        <label>Guest Name</label>
                        <input type="text" required value={guestData.name} onChange={e => setGuestData({ ...guestData, name: e.target.value })} placeholder="Full Name" />
                    </div>
                    <div className="form-group">
                        <label>Guest Email (Optional)</label>
                        <input type="email" value={guestData.email} onChange={e => setGuestData({ ...guestData, email: e.target.value })} />
                    </div>

                    <div className="summary-section">
                        <h4>{type === 'ORDER' ? 'Current Order' : 'Selected Room'}</h4>
                        {type === 'ORDER' ? (
                            <div className="mini-list">
                                {orderItems.map((item, idx) => (
                                    <div key={idx} className="mini-item">
                                        <span>{item.name}</span>
                                        <span>{item.price.toLocaleString()} RWF</span>
                                    </div>
                                ))}
                                {orderItems.length === 0 && <p className="muted">No items added.</p>}
                            </div>
                        ) : (
                            <div className="mini-item">
                                {selectedRoom ? (
                                    <>
                                        <span>{selectedRoom.name}</span>
                                        <span>{selectedRoom.pricePerNight.toLocaleString()} RWF/Night</span>
                                    </>
                                ) : <p className="muted">No room selected.</p>}
                            </div>
                        )}
                        <button type="submit" className="btn btn-primary full-width" style={{ marginTop: '1.5rem' }}>
                            Confirm {type === 'ORDER' ? 'Order' : 'Booking'}
                        </button>
                    </div>
                </form>

                <div className="catalog-section card">
                    <h3>{type === 'ORDER' ? 'Menu Catalog' : 'Available Rooms'}</h3>
                    <div className="catalog-list">
                        {type === 'ORDER' ? (
                            menuItems.map(item => (
                                <div key={item.id} className="catalog-item" onClick={() => handleAddToOrder(item)}>
                                    <div className="item-info">
                                        <strong>{item.name}</strong>
                                        <span className="muted">{item.category}</span>
                                    </div>
                                    <div className="item-action">
                                        <span>{item.price.toLocaleString()} RWF</span>
                                        <button type="button" className="btn-plus">+</button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            rooms.map(room => (
                                <div key={room.id} className={`catalog-item ${selectedRoom?.id === room.id ? 'selected' : ''}`} onClick={() => setSelectedRoom(room)}>
                                    <div className="item-info">
                                        <strong>{room.name}</strong>
                                        <span className="muted">{room.roomType} - Floor {room.floor}</span>
                                    </div>
                                    <div className="item-action">
                                        <span>{room.pricePerNight.toLocaleString()} RWF</span>
                                        <button type="button" className="btn-check">{selectedRoom?.id === room.id ? '✓' : '+'}</button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <style>{`
        .page-pad { padding-top: 2rem; padding-bottom: 3rem; }
        .type-toggle { display: flex; gap: 0.5rem; background: var(--color-surface-alt); padding: 0.3rem; border-radius: 8px; }
        .type-toggle button { background: none; border: none; padding: 0.5rem 1.25rem; border-radius: 6px; color: var(--color-text-muted); cursor: pointer; transition: all 0.2s; white-space: nowrap; }
        .type-toggle button.active { background: var(--color-gold); color: var(--color-bg); font-weight: 600; }
        
        .service-grid { display: grid; grid-template-columns: 1fr 1.5fr; gap: 2rem; margin-top: 2rem; align-items: flex-start; }
        .guest-form { padding: 2rem; }
        .summary-section { margin-top: 2rem; padding-top: 1.5rem; border-top: 1px solid rgba(0,0,0,0.05); }
        .mini-list { margin: 1rem 0; }
        .mini-item { display: flex; justify-content: space-between; padding: 0.5rem 0; font-size: 0.9rem; border-bottom: 1px solid rgba(0,0,0,0.05); }
        
        .catalog-section { padding: 2rem; max-height: 600px; overflow: hidden; display: flex; flex-direction: column; }
        .catalog-list { overflow-y: auto; flex: 1; margin-top: 1rem; padding-right: 0.5rem; }
        .catalog-item { display: flex; justify-content: space-between; align-items: center; padding: 1rem; background: var(--color-surface-alt); border-radius: 8px; margin-bottom: 0.75rem; cursor: pointer; border: 1px solid rgba(0,0,0,0.05); transition: all 0.2s; }
        .catalog-item:hover { background: var(--color-surface); border-color: var(--color-gold); }
        .catalog-item.selected { border-color: var(--color-gold); background: rgba(212,175,55,0.05); }
        
        .item-info { display: flex; flex-direction: column; }
        .item-action { display: flex; align-items: center; gap: 1rem; }
        .item-action span { font-weight: 600; color: var(--color-gold); font-size: 0.9rem; }
        
        .btn-plus, .btn-check { width: 30px; height: 30px; border-radius: 50%; border: none; background: var(--color-gold); color: #000; font-weight: 700; cursor: pointer; }
        .full-width { width: 100%; }
        
        @media (max-width: 992px) {
          .service-grid { grid-template-columns: 1fr; }
        }
      `}</style>
        </div>
    )
}
