const express = require('express');
const db      = require('../db');
const router  = express.Router();

function toCSV(rows) {
  return rows.map(r =>
    r.map(cell => {
      const s = String(cell ?? '');
      return s.includes(',') || s.includes('"') || s.includes('\n') ? `"${s.replace(/"/g,'""')}"` : s;
    }).join(',')
  ).join('\r\n');
}

function sendCSV(res, rows, filename) {
  const bom  = '\uFEFF'; // UTF-8 BOM for Excel
  const body = bom + toCSV(rows);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(body);
}

// GET /api/export?type=products
router.get('/', async (req, res) => {
  const { type, date, date_from, date_to } = req.query;

  try {
    if (type === 'products') {
      const [rows] = await db.query(
        `SELECT p.code, p.name, c.name as category, p.unit, p.quantity,
          p.min_quantity, p.cost_price, p.selling_price, p.description, p.updated_at
         FROM products p LEFT JOIN categories c ON p.category_id = c.id ORDER BY p.name`
      );
      const header = [['รหัสสินค้า','ชื่อสินค้า','หมวดหมู่','หน่วย','สต็อก','สต็อกขั้นต่ำ','ราคาทุน','ราคาขาย','หมายเหตุ','อัปเดตล่าสุด']];
      return sendCSV(res, [...header, ...rows.map(r => Object.values(r))], `products_${Date.now()}.csv`);
    }

    if (type === 'movements') {
      const from = date_from || new Date().toISOString().slice(0,7) + '-01';
      const to   = date_to   || new Date().toISOString().split('T')[0];
      const [rows] = await db.query(
        `SELECT sm.created_at, p.code, p.name,
          CASE sm.type WHEN 'in' THEN 'รับเข้า' ELSE 'เบิกออก' END as type,
          sm.quantity, sm.reference, sm.note, u.full_name
         FROM stock_movements sm
         LEFT JOIN products p ON sm.product_id = p.id
         LEFT JOIN users u ON sm.user_id = u.id
         WHERE DATE(sm.created_at) BETWEEN ? AND ? ORDER BY sm.created_at DESC`,
        [from, to]
      );
      const header = [['วันที่/เวลา','รหัสสินค้า','ชื่อสินค้า','ประเภท','จำนวน','เลขอ้างอิง','หมายเหตุ','ผู้ดำเนินการ']];
      return sendCSV(res, [...header, ...rows.map(r => Object.values(r))], `movements_${from}_${to}.csv`);
    }

    if (type === 'report_daily') {
      const reportDate = date || new Date().toISOString().split('T')[0];
      const [rows] = await db.query(
        `SELECT p.code, p.name,
          SUM(CASE WHEN sm.type='in' THEN sm.quantity ELSE 0 END) as in_qty,
          SUM(CASE WHEN sm.type='out' THEN sm.quantity ELSE 0 END) as out_qty,
          p.quantity as current_stock, p.min_quantity
         FROM products p
         LEFT JOIN stock_movements sm ON sm.product_id = p.id AND DATE(sm.created_at) = ?
         GROUP BY p.id ORDER BY p.name`,
        [reportDate]
      );
      const header = [['รหัสสินค้า','ชื่อสินค้า','รับเข้า','เบิกออก','สต็อกคงเหลือ','สต็อกขั้นต่ำ']];
      return sendCSV(res, [...header, ...rows.map(r => Object.values(r))], `daily_report_${reportDate}.csv`);
    }

    res.status(400).json({ success: false, message: 'ประเภทการส่งออกไม่ถูกต้อง' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
