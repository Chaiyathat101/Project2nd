# 📦 ระบบจัดการสินค้าคงคลัง (Node.js + Express)

## 🚀 วิธีรัน (ต้องการแค่ Docker)

```bash
docker-compose up -d
```

รอประมาณ 1-2 นาที แล้วเปิด:
- **ระบบหลัก** → http://localhost
- **phpMyAdmin** → http://localhost:8080

**Login:** `admin` / `password`

---

## 📁 โครงสร้างโปรเจค

```
inventory-system/
├── .env                        ← Environment variables
├── docker-compose.yml
├── nginx.conf                  ← Reverse proxy config
├── database/
│   └── init.sql
├── backend/
│   ├── index.js               ← Entry point (Express app)
│   ├── db.js                  ← MySQL connection pool
│   ├── package.json
│   ├── Dockerfile
│   ├── middleware/
│   │   └── auth.js            ← Session auth middleware
│   └── routes/
│       ├── auth.js            ← POST /api/auth/login, logout, GET /check
│       ├── products.js        ← CRUD /api/products
│       ├── categories.js      ← CRUD /api/categories
│       ├── movements.js       ← GET+POST /api/movements
│       ├── reports.js         ← GET /api/reports
│       └── export.js          ← GET /api/export (CSV)
└── frontend/
    ├── index.html             ← Dashboard
    ├── login.html
    ├── css/style.css
    ├── js/
    │   ├── app.js
    │   └── sidebar.js
    └── pages/
        ├── products.html
        ├── categories.html
        ├── stock-in.html
        ├── stock-out.html
        ├── movements.html
        ├── low-stock.html
        ├── report-daily.html
        └── report-monthly.html
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | เข้าสู่ระบบ |
| POST | `/api/auth/logout` | ออกจากระบบ |
| GET | `/api/auth/check` | ตรวจสอบ session |
| GET | `/api/products` | รายการสินค้า (search, filter, pagination) |
| GET | `/api/products/:id` | สินค้ารายตัว |
| POST | `/api/products` | เพิ่มสินค้า |
| PUT | `/api/products/:id` | แก้ไขสินค้า |
| DELETE | `/api/products/:id` | ลบสินค้า |
| GET | `/api/categories` | รายการหมวดหมู่ |
| POST | `/api/categories` | เพิ่มหมวดหมู่ |
| PUT | `/api/categories/:id` | แก้ไขหมวดหมู่ |
| DELETE | `/api/categories/:id` | ลบหมวดหมู่ |
| GET | `/api/movements` | ประวัติการเคลื่อนไหว |
| POST | `/api/movements` | บันทึกรับเข้า/เบิกออก |
| GET | `/api/reports?type=overview` | สถิติภาพรวม |
| GET | `/api/reports?type=daily&date=YYYY-MM-DD` | รายงานรายวัน |
| GET | `/api/reports?type=monthly&month=YYYY-MM` | รายงานรายเดือน |
| GET | `/api/reports?type=low_stock` | สินค้าใกล้หมด |
| GET | `/api/export?type=products` | Export CSV สินค้า |
| GET | `/api/export?type=movements` | Export CSV การเคลื่อนไหว |

---

## 🛑 หยุดระบบ

```bash
docker-compose down
```
