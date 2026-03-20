require('dotenv').config();
const express        = require('express');
const session        = require('express-session');
const cors           = require('cors');
const path           = require('path');

const { requireAuth } = require('./middleware/auth');
const authRouter      = require('./routes/auth');
const productsRouter  = require('./routes/products');
const categoriesRouter= require('./routes/categories');
const movementsRouter = require('./routes/movements');
const reportsRouter   = require('./routes/reports');
const exportRouter    = require('./routes/export');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware ────────────────────────────────────────────────────────
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Force UTF-8 charset on all responses
app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  next();
});
app.use(session({
  secret:            process.env.SESSION_SECRET || 'inventory_secret',
  resave:            false,
  saveUninitialized: false,
  cookie: {
    secure:   false,
    httpOnly: true,
    maxAge:   24 * 60 * 60 * 1000, // 1 day
  },
}));

// ── Routes ────────────────────────────────────────────────────────────
app.use('/api/auth',       authRouter);
app.use('/api/products',   requireAuth, productsRouter);
app.use('/api/categories', requireAuth, categoriesRouter);
app.use('/api/movements',  requireAuth, movementsRouter);
app.use('/api/reports',    requireAuth, reportsRouter);
app.use('/api/export',     requireAuth, exportRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint not found' });
});

// ── Start Server ──────────────────────────────────────────────────────
app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📦 Inventory Management System - Node.js Backend`);

  // Auto-seed admin user
  try {
    const bcrypt = require('bcryptjs');
    const db     = require('./db');
    const [rows] = await db.query("SELECT id FROM users WHERE username = 'admin'");
    if (rows.length === 0) {
      const hash = await bcrypt.hash('password', 10);
      await db.query(
        "INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)",
        ['admin', hash, 'ผู้ดูแลระบบ', 'admin']
      );
      console.log('✅ Admin user created (admin/password)');
    } else {
      console.log('✅ Admin user exists');
    }
  } catch (err) {
    console.error('⚠️ Seed warning:', err.message);
  }
});
