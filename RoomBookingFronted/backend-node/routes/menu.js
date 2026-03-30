const express = require('express');
const router = express.Router();
const { query, execute } = require('../db');
const { authenticateToken, requireAdmin, requireManagerOrAdmin } = require('../middleware/auth');

// Get categories
router.get('/categories', async (req, res) => {
  try {
    const result = await query('SELECT DISTINCT category FROM menu_items ORDER BY category');
    res.json(result.map(r => r.category));
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Get menu items by category (public)
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const items = await query('SELECT * FROM menu_items WHERE category = @category ORDER BY id', { category });
    res.json(items);
  } catch (error) {
    console.error('Get menu by category error:', error);
    res.status(500).json({ error: 'Failed to fetch menu by category' });
  }
});

// Get all menu items (public)
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    let sql = 'SELECT * FROM menu_items';
    const params = {};

    if (category) {
      sql += ' WHERE category = @category';
      params.category = category;
    }

    sql += ' ORDER BY id';

    const items = await query(sql, params);
    res.json(items);
  } catch (error) {
    console.error('Get menu error:', error);
    res.status(500).json({ error: 'Failed to fetch menu' });
  }
});

// Create menu item (admin or manager)
router.post('/', authenticateToken, requireManagerOrAdmin, async (req, res) => {
  try {
    const { name, category, price, description, imageUrl } = req.body;

    const result = await execute(
      `INSERT INTO menu_items (name, category, price, description, imageUrl)
       OUTPUT INSERTED.*
       VALUES (@name, @category, @price, @description, @imageUrl)`,
      { name, category, price, description, imageUrl }
    );

    res.json(result.recordset[0]);
  } catch (error) {
    console.error('Create menu item error:', error);
    res.status(500).json({ error: 'Failed to create menu item' });
  }
});

// Update menu item (admin or manager)
router.put('/:id', authenticateToken, requireManagerOrAdmin, async (req, res) => {
  try {
    const { name, category, price, description, imageUrl } = req.body;

    const result = await execute(
      `UPDATE menu_items 
       SET name = @name, category = @category, price = @price,
           description = @description, imageUrl = @imageUrl
       OUTPUT INSERTED.*
       WHERE id = @id`,
      { id: parseInt(req.params.id), name, category, price, description, imageUrl }
    );

    if (result.recordset.length === 0) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    res.json(result.recordset[0]);
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({ error: 'Failed to update menu item' });
  }
});

// Delete menu item (admin or manager)
router.delete('/:id', authenticateToken, requireManagerOrAdmin, async (req, res) => {
  try {
    await execute('DELETE FROM menu_items WHERE id = @id', { id: parseInt(req.params.id) });
    res.status(204).send();
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ error: 'Failed to delete menu item' });
  }
});

module.exports = router;
