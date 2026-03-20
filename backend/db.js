const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:              process.env.DB_HOST     || 'localhost',
  user:              process.env.DB_USER     || 'inventory_user',
  password:          process.env.DB_PASSWORD || 'inv1234',
  database:          process.env.DB_NAME     || 'inventory_db',
  waitForConnections: true,
  connectionLimit:   10,
  queueLimit:        0,
  charset:           'utf8mb4',
  timezone:          '+07:00',
  decimalNumbers:    true,
});

// Force UTF-8 on every new connection
pool.on('connection', (conn) => {
  conn.query("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
  conn.query("SET CHARACTER SET utf8mb4");
});

// Test connection
pool.getConnection()
  .then(async (conn) => {
    await conn.query("SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
    console.log('✅ Database connected (utf8mb4)');
    conn.release();
  })
  .catch(err => console.error('❌ DB error:', err.message));

module.exports = pool;
