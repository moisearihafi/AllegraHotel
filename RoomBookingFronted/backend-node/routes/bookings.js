const express = require('express');
const router = express.Router();
const { query, execute } = require('../db');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Middleware to allow any authenticated staff (not customers)
function requireStaff(req, res, next) {
  const role = req.user.role;
  if (role === 'ADMIN' || role === 'MANAGER' || role === 'WAITER' || role === 'CASHIER') {
    return next();
  }
  return res.status(403).json({ error: 'Staff access required' });
}

// Create booking
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { roomId, checkInDate, checkOutDate, numberOfGuests } = req.body;

    // Get user ID
    const users = await query('SELECT id FROM users WHERE email = @email', { email: req.user.email });
    const userId = users[0].id;

    // Get room price
    const rooms = await query('SELECT pricePerNight FROM rooms WHERE id = @roomId', { roomId: parseInt(roomId) });
    if (rooms.length === 0) {
      return res.status(404).json({ error: 'Room not found' });
    }

    const pricePerNight = parseFloat(rooms[0].pricePerNight);

    // RESTRICTION: Guests can only book premium rooms (above 15,000)
    const isStaff = ['ADMIN', 'MANAGER', 'CASHIER', 'WAITER'].includes(req.user.role);
    if (pricePerNight <= 15000 && !isStaff) {
      return res.status(403).json({ error: 'This standard room is reserved for staff bookings only' });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const totalPrice = pricePerNight * nights;

    const result = await execute(
      `INSERT INTO bookings (userId, roomId, checkInDate, checkOutDate, numberOfGuests, totalPrice, status)
       OUTPUT INSERTED.*
       VALUES (@userId, @roomId, @checkInDate, @checkOutDate, @numberOfGuests, @totalPrice, 'CONFIRMED')`,
      {
        userId,
        roomId: parseInt(roomId),
        checkInDate,
        checkOutDate,
        numberOfGuests: numberOfGuests || 1,
        totalPrice
      }
    );

    const booking = result.recordset[0];

    // Get room name
    const roomInfo = await query('SELECT name FROM rooms WHERE id = @roomId', { roomId: parseInt(roomId) });
    booking.roomName = roomInfo[0].name;

    res.json(booking);
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// Get my bookings
router.get('/my-bookings', authenticateToken, async (req, res) => {
  try {
    const users = await query('SELECT id FROM users WHERE email = @email', { email: req.user.email });
    const userId = users[0].id;

    const bookings = await query(
      `SELECT b.*, r.name as roomName 
       FROM bookings b
       JOIN rooms r ON b.roomId = r.id
       WHERE b.userId = @userId
       ORDER BY b.checkInDate DESC`,
      { userId }
    );

    res.json(bookings);
  } catch (error) {
    console.error('Get my bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Get all bookings (admin/manager/waiter/cashier)
router.get('/', authenticateToken, requireStaff, async (req, res) => {
  try {
    const bookings = await query(
      `SELECT b.*, r.name as roomName, u.fullName as customerName, u.email as customerEmail
       FROM bookings b
       JOIN rooms r ON b.roomId = r.id
       LEFT JOIN users u ON b.userId = u.id
       ORDER BY b.checkInDate DESC`
    );

    res.json(bookings);
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Update booking status (staff only)
router.patch('/:id/status', authenticateToken, requireStaff, async (req, res) => {
  try {
    const { status, paymentStatus, cashierId } = req.body;
    await execute(
      `UPDATE bookings SET 
        status = COALESCE(@status, status), 
        paymentStatus = COALESCE(@paymentStatus, paymentStatus), 
        cashierId = COALESCE(@cashierId, cashierId),
        paidAt = CASE WHEN @paymentStatus = 'PAID' THEN CURRENT_TIMESTAMP ELSE paidAt END
       WHERE id = @id`,
      { status, paymentStatus, cashierId, id: parseInt(req.params.id) }
    );
    const updated = await query(
      `SELECT b.*, r.name as roomName, u.fullName as customerName FROM bookings b JOIN rooms r ON b.roomId = r.id LEFT JOIN users u ON b.userId = u.id WHERE b.id = @id`,
      { id: parseInt(req.params.id) }
    );
    res.json(updated[0]);
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ error: 'Failed to update booking status' });
  }
});

// Check-In
router.patch('/:id/check-in', authenticateToken, requireStaff, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await execute(
      `UPDATE bookings SET status = 'CHECKED_IN', actualCheckIn = CURRENT_TIMESTAMP WHERE id = @id`,
      { id }
    );
    const updated = await query(
      `SELECT b.*, r.name as roomName, u.fullName as customerName FROM bookings b JOIN rooms r ON b.roomId = r.id LEFT JOIN users u ON b.userId = u.id WHERE b.id = @id`,
      { id }
    );
    res.json(updated[0]);
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ error: 'Failed to check in' });
  }
});

// Check-Out
router.patch('/:id/check-out', authenticateToken, requireStaff, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    
    // 1. Get current booking and room price
    const bookings = await query(
      `SELECT b.*, r.pricePerNight FROM bookings b JOIN rooms r ON b.roomId = r.id WHERE b.id = @id`,
      { id }
    );
    
    if (bookings.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    
    const booking = bookings[0];
    const actualCheckIn = new Date(booking.actualCheckIn || booking.checkInDate);
    const actualCheckOut = new Date(); // Current time
    
    // 2. Calculate nights (minimum 1 night)
    const diffTime = Math.abs(actualCheckOut - actualCheckIn);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const nights = Math.max(1, diffDays);
    
    const newTotalPrice = nights * parseFloat(booking.pricePerNight);
    
    // 3. Update booking
    await execute(
      `UPDATE bookings SET 
        status = 'CHECKED_OUT', 
        actualCheckOut = CURRENT_TIMESTAMP,
        totalPrice = @newTotalPrice
       WHERE id = @id`,
      { newTotalPrice, id }
    );
    
    const updated = await query(
      `SELECT b.*, r.name as roomName, u.fullName as customerName FROM bookings b JOIN rooms r ON b.roomId = r.id LEFT JOIN users u ON b.userId = u.id WHERE b.id = @id`,
      { id }
    );
    
    res.json({
      ...updated[0],
      nights,
      previousTotalPrice: booking.totalPrice
    });
  } catch (error) {
    console.error('Check-out error:', error);
    res.status(500).json({ error: 'Failed to check out' });
  }
});

module.exports = router;
