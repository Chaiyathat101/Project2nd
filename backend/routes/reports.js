const express = require('express');
const db      = require('../db');
const router  = express.Router();

// GET /api/reports?type=overview
router.get('/', async (req, res) => {
  const { type = 'overview', date, month } = req.query;

  try {
    if (type === 'overview') {
      const [[{ total_products }]] = await db.query('SELECT COUNT(*) as total_products FROM products');
      const [[{ low_stock }]]      = await db.query('SELECT COUNT(*) as low_stock FROM products WHERE quantity <= min_quantity');
      const [[{ total_in_today }]] = await db.query("SELECT COALESCE(SUM(quantity),0) as total_in_today FROM stock_movements WHERE type='in' AND DATE(created_at)=CURDATE()");
      const [[{ total_out_today }]]= await db.query("SELECT COALESCE(SUM(quantity),0) as total_out_today FROM stock_movements WHERE type='out' AND DATE(created_at)=CURDATE()");
      return res.json({ success: true, total_products, low_stock, total_in_today, total_out_today });
    }

    if (type === 'daily') {
      const reportDate = date || new Date().toISOString().split('T')[0];
      const [data] = await db.query(
        `SELECT p.code, p.name,
          SUM(CASE WHEN sm.type='in' THEN sm.quantity ELSE 0 END) as total_in,
          SUM(CASE WHEN sm.type='out' THEN sm.quantity ELSE 0 END) as total_out,
          p.quantity as current_stock, p.min_quantity,
          (p.quantity <= p.min_quantity) as is_low
         FROM products p
         LEFT JOIN stock_movements sm ON sm.product_id = p.id AND DATE(sm.created_at) = ?
         GROUP BY p.id ORDER BY p.name`,
        [reportDate]
      );
      const [[summary]] = await db.query(
        `SELECT
          COUNT(CASE WHEN type='in' THEN 1 END) as in_transactions,
          COUNT(CASE WHEN type='out' THEN 1 END) as out_transactions,
          SUM(CASE WHEN type='in' THEN quantity ELSE 0 END) as total_in_qty,
          SUM(CASE WHEN type='out' THEN quantity ELSE 0 END) as total_out_qty
         FROM stock_movements WHERE DATE(created_at) = ?`,
        [reportDate]
      );
      return res.json({ success: true, data, summary, date: reportDate });
    }

    if (type === 'monthly') {
      const reportMonth = month || new Date().toISOString().slice(0, 7);
      const monthStart  = `${reportMonth}-01`;
      const monthEnd    = new Date(new Date(monthStart).getFullYear(), new Date(monthStart).getMonth() + 1, 0).toISOString().split('T')[0];

      const [daily] = await db.query(
        `SELECT DATE(created_at) as date,
          SUM(CASE WHEN type='in' THEN quantity ELSE 0 END) as total_in,
          SUM(CASE WHEN type='out' THEN quantity ELSE 0 END) as total_out,
          COUNT(*) as transactions
         FROM stock_movements WHERE DATE(created_at) BETWEEN ? AND ?
         GROUP BY DATE(created_at) ORDER BY date ASC`,
        [monthStart, monthEnd]
      );
      const [top_products] = await db.query(
        `SELECT p.name, p.code,
          SUM(CASE WHEN sm.type='in' THEN sm.quantity ELSE 0 END) as total_in,
          SUM(CASE WHEN sm.type='out' THEN sm.quantity ELSE 0 END) as total_out
         FROM stock_movements sm JOIN products p ON sm.product_id = p.id
         WHERE DATE(sm.created_at) BETWEEN ? AND ?
         GROUP BY p.id ORDER BY (total_in + total_out) DESC LIMIT 10`,
        [monthStart, monthEnd]
      );
      return res.json({ success: true, daily, top_products, month: reportMonth });
    }

    if (type === 'low_stock') {
      const [data] = await db.query(
        `SELECT p.*, c.name as category_name FROM products p
         LEFT JOIN categories c ON p.category_id = c.id
         WHERE p.quantity <= p.min_quantity ORDER BY (p.quantity / p.min_quantity) ASC`
      );
      return res.json({ success: true, data });
    }

    res.status(400).json({ success: false, message: 'ประเภทรายงานไม่ถูกต้อง' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
