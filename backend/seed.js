// seed.js - รันครั้งเดียวตอน container start เพื่อสร้าง admin user
const bcrypt = require('bcryptjs');
const db = require('./db');

async function seed() {
  try {
    const [rows] = await db.query("SELECT id FROM users WHERE username = 'admin'");
    if (rows.length > 0) {
      console.log('✅ Admin user already exists');
      process.exit(0);
    }
    const hash = await bcrypt.hash('password', 10);
    await db.query(
      "INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)",
      ['admin', hash, 'ผู้ดูแลระบบ', 'admin']
    );
    console.log('✅ Admin user created (admin/password)');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
}

seed();
