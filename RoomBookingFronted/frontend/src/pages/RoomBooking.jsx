import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { roomsApi, bookingsApi } from '../services/api'
import { getRoomImage } from '../utils/roomImages'

function nightsBetween(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0
  const a = new Date(checkIn)
  const b = new Date(checkOut)
  return Math.max(0, Math.ceil((b - a) / (1000 * 60 * 60 * 24)))
}

export default function RoomBooking() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [room, setRoom] = useState(null)
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(1)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    roomsApi.getById(id)
      .then(setRoom)
      .catch((err) => {
        if (err.response?.status === 403) {
          toast.error('This premium room can only be assigned by staff')
          navigate('/rooms')
        } else {
          toast.error('Room not found')
        }
      })
      .finally(() => setLoading(false))
  }, [id, navigate])

  useEffect(() => {
    if (!user) navigate('/login')
  }, [user, navigate])

  const nights = nightsBetween(checkIn, checkOut)
  const pricePerNight = room?.pricePerNight ?? room?.price ?? 0
  const total = nights * pricePerNight

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!room || !checkIn || !checkOut || nights < 1) {
      toast.error('Please select valid check-in and check-out dates')
      return
    }
    setSubmitting(true)
    try {
      await bookingsApi.create({
        roomId: room.id,
        roomName: room.name || `Room ${room.roomNumber}`,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        numberOfGuests: guests,
        totalPrice: total,
        paymentStatus: 'PENDING'
      })
      toast.success('Booking confirmed!')
      navigate('/my-bookings')
    } catch (err) {
      toast.error(err.message || 'Booking failed')
    } finally {
      setSubmitting(false)
    }
  }

  if (!room) return <div className="container" style={{ padding: '2rem' }}><p className="muted">Loading…</p></div>

  const minDate = new Date().toISOString().slice(0, 10)

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '3rem', maxWidth: 600 }}>
      <h1 className="section-title">
        Book: {room.floor ? `Floor ${room.floor}, Room ${room.roomNumber}` : (room.name || `Room ${room.id}`)}
      </h1>
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-image" style={{ height: 220, backgroundImage: `url(${getRoomImage(room)})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="card-body">
          <span className="tag">{room.roomType || room.type || 'Room'}</span>
          <p className="desc">{room.description}</p>
          <p className="price">RWF {pricePerNight} / night</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="card" style={{ padding: '1.5rem' }}>
        <div className="form-group">
          <label>Check-in</label>
          <input type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} min={minDate} required />
        </div>
        <div className="form-group">
          <label>Check-out</label>
          <input type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} min={checkIn || minDate} required />
        </div>
        <div className="form-group">
          <label>Guests</label>
          <input type="number" min={1} max={10} value={guests} onChange={(e) => setGuests(Number(e.target.value))} />
        </div>
        {nights > 0 && (
          <p style={{ marginBottom: '1rem', color: 'var(--color-gold)', fontWeight: 600 }}>
            {nights} night(s) × RWF {pricePerNight} = <strong>RWF {total}</strong>
          </p>
        )}
        <button type="submit" className="btn btn-primary btn-block" disabled={submitting || nights < 1}>
          {submitting ? 'Confirming…' : 'Confirm Booking'}
        </button>
      </form>
    </div>
  )
}
