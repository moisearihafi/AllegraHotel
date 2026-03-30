const express = require('express');
const router = express.Router();
const { execute } = require('../db');
const { authenticateToken } = require('../middleware/auth');

// Create payment
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { orderId, amount, method } = req.body;
    
    const result = await execute(
      `INSERT INTO payments (orderId, amount, method, status, createdAt)
       OUTPUT INSERTED.*
       VALUES (@orderId, @amount, @method, 'COMPLETED', GETDATE())`,
      { orderId: parseInt(orderId), amount: parseFloat(amount), method }
    );

    res.json(result.recordset[0]);
  } catch (error) {
    console.error('Create payment error:', error);
    res.status(500).json({ error: 'Failed to create payment' });
  }
});

module.exports = router;
