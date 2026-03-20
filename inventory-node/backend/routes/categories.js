const express = require('express');
const db      = require('../db');
const router  = express.Router();

// GET /api/categories
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT c.*, COUNT(p.id) as product_count FROM categories c LEFT JOIN products p ON p.category_id = c.id GROUP BY c.id ORDER BY c.name'
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/categories/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT c.*, COUNT(p.id) as product_count FROM categories c LEFT JOIN products p ON p.category_id = c.id WHERE c.id = ? GROUP BY c.id',
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ success: false, message: 'ไม่พบหมวดหมู่' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/categories
router.post('/', async (req, res) => {
  const { name, description = '' } = req.body;
  if (!name) return res.status(422).json({ success: false, message: 'กรุณากรอกชื่อหมวดหมู่' });

  try {
    const [dup] = await db.query('SELECT id FROM categories WHERE name = ?', [name]);
    if (dup[0]) return res.status(409).json({ success: false, message: 'ชื่อหมวดหมู่นี้มีอยู่แล้ว' });

    const [result] = await db.query('INSERT INTO categories (name, description) VALUES (?, ?)', [name, description]);
    res.status(201).json({ success: true, id: result.insertId, message: 'เพิ่มหมวดหมู่สำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/categories/:id
router.put('/:id', async (req, res) => {
  const { name, description = '' } = req.body;
  if (!name) return res.status(422).json({ success: false, message: 'กรุณากรอกชื่อหมวดหมู่' });

  try {
    const [rows] = await db.query('SELECT id FROM categories WHERE id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ success: false, message: 'ไม่พบหมวดหมู่' });

    await db.query('UPDATE categories SET name=?, description=? WHERE id=?', [name, description, req.params.id]);
    res.json({ success: true, message: 'แก้ไขหมวดหมู่สำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/categories/:id
router.delete('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name FROM categories WHERE id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ success: false, message: 'ไม่พบหมวดหมู่' });

    await db.query('DELETE FROM categories WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: `ลบหมวดหมู่ '${rows[0].name}' สำเร็จ` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
