const express = require('express');
const router = express.Router();
const { query, execute } = require('../db');
const { authenticateToken, optionalAuthenticate, requireAdmin } = require('../middleware/auth');

// Helper to check if user is staff
function isStaff(user) {
  if (!user) return false;
  const staffRoles = ['ADMIN', 'MANAGER', 'CASHIER', 'WAITER'];
  return staffRoles.includes(user.role);
}

// Get all rooms (public/staff)
router.get('/', optionalAuthenticate, async (req, res) => {
  try {
    const { roomType, limit } = req.query;
    let sql = 'SELECT * FROM rooms WHERE available = true';
    const params = {};

    // Filter by price for non-staff
    if (!isStaff(req.user)) {
      sql += ' AND pricePerNight > 15000';
    }

    if (roomType) {
      sql += ' AND UPPER(roomType) = UPPER(@roomType)';
      params.roomType = roomType;
    }

    sql += ' ORDER BY id';

    if (limit) {
      sql += ` LIMIT @limit OFFSET 0`;
      params.limit = parseInt(limit);
    }

    const rooms = await query(sql, params);
    res.json(rooms);
  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
});

// Get room by ID (public/staff)
router.get('/:id', optionalAuthenticate, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const rooms = await query('SELECT * FROM rooms WHERE id = @id', { id });
    
    if (rooms.length === 0) {
      return res.status(404).json({ error: 'Room not found' });
    }

    const room = rooms[0];

    // Check if customer is trying to access a room that is reserved for staff (e.g. standard rooms)
    if (room.pricePerNight <= 15000 && !isStaff(req.user)) {
      return res.status(403).json({ error: 'This room is only accessible to staff' });
    }

    res.json(room);
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({ error: 'Failed to fetch room' });
  }
});

// Create room (admin only)
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, roomType, pricePerNight, description, imageUrl, floor, roomNumber, available } = req.body;
    
    const result = await execute(
      `INSERT INTO rooms (name, roomType, pricePerNight, description, imageUrl, floor, roomNumber, available)
       VALUES (@name, @roomType, @pricePerNight, @description, @imageUrl, @floor, @roomNumber, @available)`,
      { 
        name, 
        roomType, 
        pricePerNight: Number(pricePerNight), 
        description: description || '', 
        imageUrl: imageUrl || '', 
        floor: Number(floor) || 1, 
        roomNumber: Number(roomNumber), 
        available: available !== undefined ? available : true 
      }
    );

    if (result.recordset && result.recordset.length > 0) {
      res.json(result.recordset[0]);
    } else {
      res.json({ id: result.lastID, name, roomType });
    }
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({ error: error.message || 'Failed to create room' });
  }
});

// Update room (admin only)
router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { name, roomType, pricePerNight, description, imageUrl, floor, roomNumber, available } = req.body;
    const id = parseInt(req.params.id);

    const result = await execute(
      `UPDATE rooms 
       SET name = @name, roomType = @roomType, pricePerNight = @pricePerNight,
           description = @description, imageUrl = @imageUrl, floor = @floor,
           roomNumber = @roomNumber, available = @available
       WHERE id = @id`,
      { 
        id, 
        name, 
        roomType, 
        pricePerNight: Number(pricePerNight), 
        description: description || '', 
        imageUrl: imageUrl || '', 
        floor: Number(floor) || 1, 
        roomNumber: Number(roomNumber), 
        available: available !== undefined ? available : true 
      }
    );

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Room not found' });
    }

    if (result.recordset && result.recordset.length > 0) {
      res.json(result.recordset[0]);
    } else {
      res.json({ id, name, roomType });
    }
  } catch (error) {
    console.error('Update room error:', error);
    res.status(500).json({ error: error.message || 'Failed to update room' });
  }
});

// Delete room (admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await execute('DELETE FROM rooms WHERE id = @id', { id: parseInt(req.params.id) });
    res.status(204).send();
  } catch (error) {
    console.error('Delete room error:', error);
    res.status(500).json({ error: 'Failed to delete room' });
  }
});

module.exports = router;
