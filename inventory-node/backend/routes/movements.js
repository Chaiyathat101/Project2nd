const express = require('express');
const db      = require('../db');
const router  = express.Router();

// GET /api/movements
router.get('/', async (req, res) => {
  const { type = '', product_id = '', date_from = '', date_to = '', page = 1, per_page = 50 } = req.query;
  const limit  = Math.min(200, Math.max(10, parseInt(per_page)));
  const offset = (Math.max(1, parseInt(page)) - 1) * limit;

  let where  = 'WHERE 1=1';
  const params = [];

  if (type && ['in','out'].includes(type)) { where += ' AND sm.type = ?'; params.push(type); }
  if (product_id) { where += ' AND sm.product_id = ?'; params.push(parseInt(product_id)); }
  if (date_from)  { where += ' AND DATE(sm.created_at) >= ?'; params.push(date_from); }
  if (date_to)    { where += ' AND DATE(sm.created_at) <= ?'; params.push(date_to); }

  try {
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total FROM stock_movements sm ${where}`, params
    );
    const [rows] = await db.query(
      `SELECT sm.*, p.name as product_name, p.code as product_code, u.full_name as user_name
       FROM stock_movements sm
       LEFT JOIN products p ON sm.product_id = p.id
       LEFT JOIN users u ON sm.user_id = u.id
       ${where} ORDER BY sm.created_at DESC LIMIT ? OFFSET ?`,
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

// POST /api/movements
router.post('/', async (req, res) => {
  const { product_id, type, quantity, reference = '', note = '' } = req.body;

  if (!product_id) return res.status(422).json({ success: false, message: 'กรุณาระบุ product_id' });
  if (!['in','out'].includes(type)) return res.status(422).json({ success: false, message: 'type ต้องเป็น "in" หรือ "out"' });
  if (!quantity || quantity <= 0) return res.status(422).json({ success: false, message: 'จำนวนต้องมากกว่า 0' });

  const conn = await db.getConnection();
  try {
    const [products] = await conn.query('SELECT id, name, quantity, unit FROM products WHERE id = ?', [product_id]);
    const product = products[0];
    if (!product) return res.status(404).json({ success: false, message: 'ไม่พบสินค้า' });

    if (type === 'out' && product.quantity < quantity) {
      return res.status(422).json({
        success: false,
        message: `สินค้าในคลังไม่เพียงพอ (คงเหลือ: ${product.quantity} ${product.unit})`,
      });
    }

    await conn.beginTransaction();

    const [result] = await conn.query(
      'INSERT INTO stock_movements (product_id, type, quantity, reference, note, user_id) VALUES (?, ?, ?, ?, ?, ?)',
      [product_id, type, quantity, reference, note, req.session.userId]
    );

    const op = type === 'in' ? '+' : '-';
    await conn.query(`UPDATE products SET quantity = quantity ${op} ?, updated_at = NOW() WHERE id = ?`, [quantity, product_id]);

    await conn.commit();

    const newQty = product.quantity + (type === 'in' ? quantity : -quantity);
    res.status(201).json({
      success:      true,
      message:      type === 'in' ? 'รับสินค้าเข้าสำเร็จ' : 'เบิกสินค้าออกสำเร็จ',
      movement_id:  result.insertId,
      new_quantity: newQty,
    });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: err.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
