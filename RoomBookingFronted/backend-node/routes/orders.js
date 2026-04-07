const express = require('express');
const router = express.Router();
const { query, execute } = require('../db');
const { authenticateToken, requireAdmin, requireManagerOrAdmin } = require('../middleware/auth');

// Middleware to allow any authenticated staff (not customers)
function requireStaff(req, res, next) {
  const role = req.user.role;
  if (role === 'ADMIN' || role === 'MANAGER' || role === 'WAITER' || role === 'CASHIER') {
    return next();
  }
  return res.status(403).json({ error: 'Staff access required' });
}

// Create order
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { items } = req.body;

    // Get user ID
    const users = await query('SELECT id FROM users WHERE email = @email', { email: req.user.email });
    const userId = users[0].id;

    // Calculate total
    let totalAmount = 0;
    for (const item of items) {
      const menuItems = await query('SELECT price FROM menu_items WHERE id = @id', { id: item.menuItemId });
      if (menuItems.length === 0) {
        return res.status(404).json({ error: `Menu item ${item.menuItemId} not found` });
      }
      const price = item.price || parseFloat(menuItems[0].price);
      totalAmount += price * item.quantity;
    }

    // Create order
    const orderResult = await execute(
      `INSERT INTO orders (userId, totalAmount, status, createdAt)
       OUTPUT INSERTED.*
       VALUES (@userId, @totalAmount, 'PLACED', GETDATE())`,
      { userId, totalAmount }
    );

    const order = orderResult.recordset[0];
    const orderId = order.id;

    // Create order items
    for (const item of items) {
      const menuItems = await query('SELECT price FROM menu_items WHERE id = @id', { id: item.menuItemId });
      const price = item.price || parseFloat(menuItems[0].price);

      await execute(
        `INSERT INTO order_items (orderId, menuItemId, quantity, price)
         VALUES (@orderId, @menuItemId, @quantity, @price)`,
        { orderId, menuItemId: item.menuItemId, quantity: item.quantity, price }
      );
    }

    // Get order with items
    const orderItems = await query(
      `SELECT oi.*, mi.name as itemName
       FROM order_items oi
       JOIN menu_items mi ON oi.menuItemId = mi.id
       WHERE oi.orderId = @orderId`,
      { orderId }
    );

    order.items = orderItems;
    res.json(order);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// Get my orders
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const users = await query('SELECT id FROM users WHERE email = @email', { email: req.user.email });
    const userId = users[0].id;

    const orders = await query(
      `SELECT * FROM orders WHERE userId = @userId ORDER BY createdAt DESC`,
      { userId }
    );

    // Get items for each order
    for (const order of orders) {
      const items = await query(
        `SELECT oi.*, mi.name as itemName
         FROM order_items oi
         JOIN menu_items mi ON oi.menuItemId = mi.id
         WHERE oi.orderId = @orderId`,
        { orderId: order.id }
      );
      order.items = items;
    }

    res.json(orders);
  } catch (error) {
    console.error('Get my orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Get all orders (admin/manager/waiter/cashier)
router.get('/', authenticateToken, requireStaff, async (req, res) => {
  try {
    const orders = await query(
      `SELECT o.*, u.fullName as customerName, u.email as customerEmail FROM orders o LEFT JOIN users u ON o.userId = u.id ORDER BY o.createdAt DESC`
    );

    // Get items for each order
    for (const order of orders) {
      const items = await query(
        `SELECT oi.*, mi.name as itemName
         FROM order_items oi
         JOIN menu_items mi ON oi.menuItemId = mi.id
         WHERE oi.orderId = @orderId`,
        { orderId: order.id }
      );
      order.items = items;
    }

    res.json(orders);
  } catch (error) {
    console.error('Get all orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Update order status (staff only)
router.patch('/:id/status', authenticateToken, requireStaff, async (req, res) => {
  try {
    const { status, paymentStatus, cashierId } = req.body;
    await execute(
      `UPDATE orders SET 
        status = COALESCE(@status, status), 
        paymentStatus = COALESCE(@paymentStatus, paymentStatus), 
        cashierId = COALESCE(@cashierId, cashierId),
        paidAt = CASE WHEN @status = 'PAID' OR @paymentStatus = 'PAID' THEN CURRENT_TIMESTAMP ELSE paidAt END
       WHERE id = @id`,
      { status, paymentStatus, cashierId, id: parseInt(req.params.id) }
    );
    const updated = await query(`SELECT o.*, u.fullName as customerName FROM orders o LEFT JOIN users u ON o.userId = u.id WHERE o.id = @id`, { id: parseInt(req.params.id) });
    res.json(updated[0]);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
});

// Get my orders
router.get('/my-orders', authenticateToken, async (req, res) => {
  try {
    const users = await query('SELECT id FROM users WHERE email = @email', { email: req.user.email });
    const userId = users[0].id;

    const orders = await query(
      `SELECT * FROM orders WHERE userId = @userId ORDER BY createdAt DESC`,
      { userId }
    );

    // Get items for each order
    for (const order of orders) {
      const items = await query(
        `SELECT oi.*, mi.name as itemName
         FROM order_items oi
         JOIN menu_items mi ON oi.menuItemId = mi.id
         WHERE oi.orderId = @orderId`,
        { orderId: order.id }
      );
      order.items = items;
    }

    res.json(orders);
  } catch (error) {
    console.error('Get my orders error:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

module.exports = router;
