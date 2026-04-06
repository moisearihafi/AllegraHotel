const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { query, execute } = require('../db');
const { authenticateToken, requireAdmin, requireManagerOrAdmin } = require('../middleware/auth');

// --- User Management ---

// Create Staff (Manager, Waiter, Cashier)
router.post('/users', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { fullName, email, role } = req.body;
        const defaultPassword = 'welcome@123';

        if (!fullName || !email || !role) {
            return res.status(400).json({ error: 'fullName, email, and role are required' });
        }

        if (!['MANAGER', 'WAITER', 'CASHIER'].includes(role.toUpperCase())) {
            return res.status(400).json({ error: 'Invalid role' });
        }

        // Check if user exists
        const existing = await query('SELECT id FROM users WHERE email = @email', { email });
        if (existing.length > 0) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        const hashedPassword = await bcrypt.hash(defaultPassword, 10);

        const result = await execute(
            `INSERT INTO users (fullName, email, password, role, requiresPasswordChange) 
       OUTPUT INSERTED.id, INSERTED.fullName, INSERTED.email, INSERTED.role
       VALUES (@fullName, @email, @password, @role, true)`,
            { fullName, email, password: hashedPassword, role: role.toUpperCase() }
        );

        res.status(201).json({
            message: 'Staff created successfully',
            user: result.recordset[0]
        });
    } catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({ error: 'Failed to create user' });
    }
});

// List all staff
router.get('/users', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const users = await query(
            "SELECT id, fullName, email, role, requiresPasswordChange FROM users WHERE role IN ('MANAGER', 'WAITER', 'CASHIER')"
        );
        res.json(users);
    } catch (error) {
        console.error('List users error:', error);
        res.status(500).json({ error: 'Failed to list users' });
    }
});

// Update user profile
router.put('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const { fullName, email, role } = req.body;

        await execute(
            'UPDATE users SET fullName = @fullName, email = @email, role = @role WHERE id = @id',
            { fullName, email, role: role.toUpperCase(), id }
        );

        res.json({ message: 'User updated successfully' });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ error: 'Failed to update user' });
    }
});

// Delete user
router.delete('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        await execute('DELETE FROM users WHERE id = @id', { id });
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ error: 'Failed to delete user' });
    }
});

// --- Reports & Activities ---

// Financial Report (Revenue vs Expenses)
router.get('/reports/financial', authenticateToken, requireManagerOrAdmin, async (req, res) => {
    try {
        // Total Revenue from Bookings
        const bookingRevenue = await query("SELECT SUM(totalPrice) as total FROM bookings WHERE status = 'CONFIRMED'");

        // Total Revenue from Orders (Payments table)
        const orderRevenue = await query("SELECT SUM(amount) as total FROM payments WHERE status = 'COMPLETED'");

        // Total Expenses
        const totalExpenses = await query("SELECT SUM(amount) as total FROM expenses");

        const revenue = (bookingRevenue[0].total || 0) + (orderRevenue[0].total || 0);
        const expenses = totalExpenses[0].total || 0;

        res.json({
            summary: {
                totalRevenue: revenue,
                totalExpenses: expenses,
                netProfit: revenue - expenses
            },
            details: {
                bookingRevenue: bookingRevenue[0].total || 0,
                orderRevenue: orderRevenue[0].total || 0
            }
        });
    } catch (error) {
        console.error('Financial report error:', error);
        res.status(500).json({ error: 'Failed to generate financial report' });
    }
});

// Customer Activities (Bookings and Orders)
router.get('/customers/activity', authenticateToken, requireManagerOrAdmin, async (req, res) => {
    try {
        // Get all bookings with user info
        const bookings = await query(
            `SELECT b.id, u.fullName, u.email, r.name as roomName, b.checkInDate, b.checkOutDate, b.totalPrice, b.status, b.id as activityId, 'BOOKING' as type
       FROM bookings b
       JOIN users u ON b.userId = u.id
       JOIN rooms r ON b.roomId = r.id`
        );

        // Get all orders with user info
        const ordersRows = await query(
            `SELECT o.id, u.fullName, u.email, o.totalAmount as totalPrice, o.status, o.createdAt, o.id as activityId, 'ORDER' as type
       FROM orders o
       JOIN users u ON o.userId = u.id`
        );

        // Fetch items for each order to show what was consumed
        const orders = [];
        for (const order of ordersRows) {
            const items = await query(
                `SELECT oi.*, mi.name as itemName
                 FROM order_items oi
                 JOIN menu_items mi ON oi.menuItemId = mi.id
                 WHERE oi.orderId = @orderId`,
                { orderId: order.id }
            );
            orders.push({ ...order, items });
        }

        // Combine and sort by date (simulated)
        const activities = [...bookings, ...orders].sort((a, b) => {
            const dateA = new Date(a.checkInDate || a.createdAt);
            const dateB = new Date(b.checkInDate || b.createdAt);
            return dateB - dateA;
        });

        res.json(activities);
    } catch (error) {
        console.error('Customer activity error:', error);
        res.status(500).json({ error: 'Failed to fetch customer activities' });
    }
});

// Staff Performance Reports
router.get('/reports/staff-performance', authenticateToken, requireManagerOrAdmin, async (req, res) => {
    try {
        const { period } = req.query;
        let dateFilter = '1=1';

        if (period === 'daily') {
            dateFilter = "createdAt >= CURDATE()";
        } else if (period === 'weekly') {
            dateFilter = "createdAt >= DATE_SUB(NOW(), INTERVAL 7 DAY)";
        } else if (period === 'monthly') {
            dateFilter = "createdAt >= DATE_SUB(NOW(), INTERVAL 30 DAY)";
        }

        // Adjust filter for bookings which use checkInDate
        const bookingDateFilter = dateFilter.replace('createdAt', 'b.checkInDate');
        const orderDateFilter = dateFilter.replace('createdAt', 'o.createdAt');

        const staffPerformance = await query(`
            SELECT 
                u.id, 
                u.fullName as name, 
                u.role,
                (
                    SELECT COUNT(*) FROM bookings b 
                    WHERE b.cashierId = u.id AND b.paymentStatus = 'PAID' AND ${bookingDateFilter}
                ) +
                (
                    SELECT COUNT(*) FROM orders o 
                    WHERE o.cashierId = u.id AND (o.paymentStatus = 'PAID' OR o.status = 'PAID') AND ${orderDateFilter}
                ) as customersServed,
                (
                    SELECT IFNULL(SUM(totalPrice), 0) FROM bookings b 
                    WHERE b.cashierId = u.id AND b.paymentStatus = 'PAID' AND ${bookingDateFilter}
                ) +
                (
                    SELECT IFNULL(SUM(totalAmount), 0) FROM orders o 
                    WHERE o.cashierId = u.id AND (o.paymentStatus = 'PAID' OR o.status = 'PAID') AND ${orderDateFilter}
                ) as totalRevenue
            FROM users u
            WHERE u.role IN ('MANAGER', 'WAITER', 'CASHIER')
        `);

        res.json(staffPerformance);
    } catch (error) {
        console.error('Staff performance report error:', error);
        res.status(500).json({ error: 'Failed to generate staff performance report' });
    }
});

// --- Expense Management ---

// Create Expense
router.post('/expenses', authenticateToken, requireManagerOrAdmin, async (req, res) => {
    try {
        const { description, amount, category } = req.body;

        if (!description || !amount || !category) {
            return res.status(400).json({ error: 'description, amount, and category are required' });
        }

        const result = await execute(
            `INSERT INTO expenses (description, amount, category)
             VALUES (@description, @amount, @category)`,
            { description, amount: Number(amount), category }
        );

        res.status(201).json({ 
            message: 'Expense recorded successfully',
            id: result.lastID 
        });
    } catch (error) {
        console.error('Create expense error:', error);
        res.status(500).json({ error: 'Failed to record expense' });
    }
});

// Get all expenses
router.get('/expenses', authenticateToken, requireManagerOrAdmin, async (req, res) => {
    try {
        const expenses = await query('SELECT * FROM expenses ORDER BY createdAt DESC');
        res.json(expenses);
    } catch (error) {
        console.error('List expenses error:', error);
        res.status(500).json({ error: 'Failed to list expenses' });
    }
});

module.exports = router;
