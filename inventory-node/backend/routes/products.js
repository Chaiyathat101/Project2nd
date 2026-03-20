const express = require('express');
const db      = require('../db');
const router  = express.Router();

// GET /api/products  — list with search, filter, pagination
router.get('/', async (req, res) => {
  const { search = '', category = '', low_stock = '', page = 1, per_page = 15 } = req.query;
  const limit  = Math.min(100, Math.max(5, parseInt(per_page)));
  const offset = (Math.max(1, parseInt(page)) - 1) * limit;

  let where  = 'WHERE 1=1';
  const params = [];

  if (search) {
    where += ' AND (p.name LIKE ? OR p.code LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  if (category) {
    where += ' AND p.category_id = ?';
    params.push(parseInt(category));
  }
  if (low_stock === '1') {
    where += ' AND p.quantity <= p.min_quantity';
  }

  try {
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total FROM products p LEFT JOIN categories c ON p.category_id = c.id ${where}`,
      params
    );
    const [rows] = await db.query(
      `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ${where} ORDER BY p.name ASC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );
    res.json({
      success: true,
      data: rows,
      meta: { total, page: parseInt(page), per_page: limit, last_page: Math.ceil(total / limit) },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?',
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ success: false, message: 'ไม่พบสินค้า' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/products
router.post('/', async (req, res) => {
  const { code, name, unit, category_id, quantity = 0, min_quantity = 10, cost_price = 0, selling_price = 0, description = '' } = req.body;

  if (!code || !name || !unit) {
    return res.status(422).json({ success: false, message: 'กรุณากรอก code, name และ unit' });
  }

  try {
    const [existing] = await db.query('SELECT id FROM products WHERE code = ?', [code]);
    if (existing[0]) return res.status(409).json({ success: false, message: 'รหัสสินค้านี้มีอยู่แล้ว' });

    const [result] = await db.query(
      'INSERT INTO products (code, name, category_id, unit, quantity, min_quantity, cost_price, selling_price, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [code, name, category_id || null, unit, quantity, min_quantity, cost_price, selling_price, description]
    );

    // บันทึก stock เริ่มต้น
    if (quantity > 0) {
      await db.query(
        "INSERT INTO stock_movements (product_id, type, quantity, reference, note, user_id) VALUES (?, 'in', ?, 'INIT', 'เพิ่มสินค้าใหม่', ?)",
        [result.insertId, quantity, req.session.userId]
      );
    }

    res.status(201).json({ success: true, id: result.insertId, message: 'เพิ่มสินค้าสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/products/:id
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { code, name, unit, category_id, min_quantity = 10, cost_price = 0, selling_price = 0, description = '' } = req.body;

  if (!code || !name || !unit) {
    return res.status(422).json({ success: false, message: 'กรุณากรอก code, name และ unit' });
  }

  try {
    const [existing] = await db.query('SELECT id FROM products WHERE id = ?', [id]);
    if (!existing[0]) return res.status(404).json({ success: false, message: 'ไม่พบสินค้า' });

    const [dup] = await db.query('SELECT id FROM products WHERE code = ? AND id != ?', [code, id]);
    if (dup[0]) return res.status(409).json({ success: false, message: 'รหัสสินค้านี้มีอยู่แล้ว' });

    await db.query(
      'UPDATE products SET code=?, name=?, category_id=?, unit=?, min_quantity=?, cost_price=?, selling_price=?, description=?, updated_at=NOW() WHERE id=?',
      [code, name, category_id || null, unit, min_quantity, cost_price, selling_price, description, id]
    );
    res.json({ success: true, message: 'แก้ไขสินค้าสำเร็จ' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/products/:id
router.delete('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name FROM products WHERE id = ?', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ success: false, message: 'ไม่พบสินค้า' });

    await db.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: `ลบสินค้า '${rows[0].name}' สำเร็จ` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
