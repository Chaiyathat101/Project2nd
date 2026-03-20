-- =============================================
-- Inventory Management System - Database Init
-- =============================================

CREATE DATABASE IF NOT EXISTS inventory_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE inventory_db;

-- ตารางผู้ใช้งาน
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('admin','staff') DEFAULT 'staff',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ตารางหมวดหมู่สินค้า
CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ตารางสินค้า
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    category_id INT,
    unit VARCHAR(30) NOT NULL DEFAULT 'ชิ้น',
    quantity INT NOT NULL DEFAULT 0,
    min_quantity INT NOT NULL DEFAULT 10,
    cost_price DECIMAL(10,2) DEFAULT 0,
    selling_price DECIMAL(10,2) DEFAULT 0,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ตารางบันทึกการเคลื่อนไหวสินค้า
CREATE TABLE IF NOT EXISTS stock_movements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    type ENUM('in','out') NOT NULL,
    quantity INT NOT NULL,
    reference VARCHAR(100),
    note TEXT,
    user_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- =============================================
-- ข้อมูลเริ่มต้น
-- =============================================

-- ผู้ใช้ admin (password: admin1234)
INSERT INTO users (username, password, full_name, role) VALUES
('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ผู้ดูแลระบบ', 'admin'),
('staff1', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'พนักงาน 1', 'staff');

-- หมวดหมู่สินค้า
INSERT INTO categories (name, description) VALUES
('อิเล็กทรอนิกส์', 'สินค้าประเภทอิเล็กทรอนิกส์และเทคโนโลยี'),
('เครื่องใช้สำนักงาน', 'อุปกรณ์สำนักงานและเครื่องเขียน'),
('วัสดุสิ้นเปลือง', 'วัสดุที่ใช้แล้วหมดไป'),
('อาหารและเครื่องดื่ม', 'สินค้าประเภทอาหารและเครื่องดื่ม');

-- สินค้าตัวอย่าง
INSERT INTO products (code, name, category_id, unit, quantity, min_quantity, cost_price, selling_price) VALUES
('PRD001', 'เมาส์ไร้สาย Logitech', 1, 'ชิ้น', 45, 10, 350, 550),
('PRD002', 'คีย์บอร์ด Mechanical', 1, 'ชิ้น', 8, 10, 800, 1200),
('PRD003', 'กระดาษ A4 80g', 2, 'รีม', 120, 20, 90, 130),
('PRD004', 'ปากกาลูกลื่น', 2, 'โหล', 6, 15, 40, 65),
('PRD005', 'หมึกปริ้นเตอร์ Canon', 3, 'ชุด', 3, 5, 280, 420),
('PRD006', 'น้ำดื่มบรรจุขวด 1L', 4, 'แพ็ค', 200, 30, 50, 70);

-- บันทึกการเคลื่อนไหวเริ่มต้น
INSERT INTO stock_movements (product_id, type, quantity, reference, note, user_id) VALUES
(1, 'in', 45, 'PO-001', 'รับสินค้าครั้งแรก', 1),
(2, 'in', 8, 'PO-001', 'รับสินค้าครั้งแรก', 1),
(3, 'in', 120, 'PO-001', 'รับสินค้าครั้งแรก', 1),
(4, 'in', 6, 'PO-001', 'รับสินค้าครั้งแรก', 1),
(5, 'in', 3, 'PO-001', 'รับสินค้าครั้งแรก', 1),
(6, 'in', 200, 'PO-001', 'รับสินค้าครั้งแรก', 1);
