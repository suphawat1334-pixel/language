const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5019;
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_atelier_bag_luxury_2026';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'db',
  port: Number(process.env.DB_PORT) || 4000,
  user: process.env.DB_USER || 'bag_admin',
  password: process.env.DB_PASSWORD || 'bagpassword123',
  database: process.env.DB_NAME || 'atelier_bag_db',
  ssl: { rejectUnauthorized: true },
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10
});

async function logActivity(actionType, actorUsername, targetUsername, detail) {
  try {
    await pool.query(
      'INSERT INTO activity_logs (action_type, actor_username, target_username, detail) VALUES (?, ?, ?, ?)',
      [actionType, actorUsername, targetUsername, detail]
    );
  } catch (err) {
    console.error('Log error:', err.message);
  }
}

async function initSystemData() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        full_name VARCHAR(150) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'customer',
        last_login DATETIME NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS activity_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        action_type VARCHAR(50) NOT NULL,
        actor_username VARCHAR(100) NOT NULL,
        target_username VARCHAR(100) NOT NULL,
        detail TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        category VARCHAR(100) NOT NULL,
        material_size VARCHAR(200),
        price DECIMAL(10, 2) NOT NULL DEFAULT 0,
        stock INT NOT NULL DEFAULT 10,
        description TEXT,
        image_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NULL,
        customer_name VARCHAR(200) NOT NULL,
        shipping_address TEXT NULL,
        payment_method VARCHAR(100) NULL DEFAULT 'เก็บเงินปลายทาง (COD)',
        total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
        status VARCHAR(50) NOT NULL DEFAULT 'รอจัดส่ง',
        cancel_reason VARCHAR(255) NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL,
        product_id INT NULL,
        product_name VARCHAR(200) NOT NULL,
        category VARCHAR(100),
        quantity INT NOT NULL DEFAULT 1,
        price DECIMAL(10, 2) NOT NULL DEFAULT 0,
        CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    // ตรวจสอบคอลัมน์เสริมของ orders กรณีตารางเดิมมีอยู่แล้ว
    const [addrCols] = await pool.query("SHOW COLUMNS FROM orders LIKE 'shipping_address'");
    if (addrCols.length === 0) await pool.query("ALTER TABLE orders ADD COLUMN shipping_address TEXT NULL AFTER customer_name");

    const [payCols] = await pool.query("SHOW COLUMNS FROM orders LIKE 'payment_method'");
    if (payCols.length === 0) await pool.query("ALTER TABLE orders ADD COLUMN payment_method VARCHAR(100) NULL DEFAULT 'เก็บเงินปลายทาง (COD)' AFTER shipping_address");

    const [cancelCols] = await pool.query("SHOW COLUMNS FROM orders LIKE 'cancel_reason'");
    if (cancelCols.length === 0) await pool.query("ALTER TABLE orders ADD COLUMN cancel_reason VARCHAR(255) NULL AFTER status");

    await pool.query(`
      CREATE TABLE IF NOT EXISTS order_reviews (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id INT NOT NULL UNIQUE,
        customer_name VARCHAR(150) NOT NULL,
        is_anonymous TINYINT(1) NOT NULL DEFAULT 0,
        product_rating INT NOT NULL DEFAULT 5,
        product_comment TEXT,
        delivery_rating INT NOT NULL DEFAULT 5,
        delivery_comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_review_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    const [anonCols] = await pool.query("SHOW COLUMNS FROM order_reviews LIKE 'is_anonymous'");
    if (anonCols.length === 0) await pool.query("ALTER TABLE order_reviews ADD COLUMN is_anonymous TINYINT(1) NOT NULL DEFAULT 0 AFTER customer_name");

    await pool.query(`
      CREATE TABLE IF NOT EXISTS coupons (
        id INT AUTO_INCREMENT PRIMARY KEY,
        code VARCHAR(50) NOT NULL UNIQUE,
        description VARCHAR(255) NOT NULL,
        discount_type ENUM('fixed', 'percent') NOT NULL DEFAULT 'fixed',
        discount_value DECIMAL(10, 2) NOT NULL,
        min_spend DECIMAL(10, 2) NOT NULL DEFAULT 0,
        usage_limit INT NOT NULL DEFAULT 100,
        used_count INT NOT NULL DEFAULT 0,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    const [couponRows] = await pool.query('SELECT COUNT(*) as count FROM coupons');
    if (couponRows[0].count === 0) {
      await pool.query(`
        INSERT INTO coupons (code, description, discount_type, discount_value, min_spend, usage_limit, used_count, is_active) VALUES
        ('WELCOME300', 'ส่วนลดต้อนรับสมาชิกใหม่ ลดทันที 300 บาท', 'fixed', 300.00, 2000.00, 100, 0, 1),
        ('ATELIER10', 'โปรโมชั่นพิเศษประจำฤดูกาล ลด 10% ทุกใบ', 'percent', 10.00, 1500.00, 200, 0, 1),
        ('VIP500', 'เอกสิทธิ์นักช้อป ลดเพิ่ม 500 บาท เมื่อช้อปครบ 4,000 บาท', 'fixed', 500.00, 4000.00, 50, 0, 1)
      `);
    }

    // สร้างและอัปเดตบัญชีเริ่มต้น 4 ระดับสิทธิ์ (รหัสผ่านใหม่: 123456789)
    const hash = await bcrypt.hash('123456789', 10);
    const defaultAccounts = [
      ['superadmin', 'ผู้บริหารสูงสุด (SuperAdmin)', 'SuperAdmin'],
      ['admin', 'ผู้จัดการบูทีค (Admin)', 'Admin'],
      ['staff', 'พนักงานดูแลสต็อก (Staff)', 'staff'],
      ['customer', 'สมาชิกวีไอพี (Customer)', 'customer']
    ];
    for (const [uname, fname, r] of defaultAccounts) {
      const [exists] = await pool.query('SELECT id FROM users WHERE username = ?', [uname]);
      if (exists.length === 0) {
        await pool.query(
          'INSERT INTO users (username, password, full_name, role) VALUES (?, ?, ?, ?)',
          [uname, hash, fname, r]
        );
      } else {
        await pool.query(
          'UPDATE users SET password = ? WHERE username = ?',
          [hash, uname]
        );
      }
    }
    console.log('✅ Database tables & default accounts verified successfully.');
  } catch (err) {
    console.error('⏳ Waiting for MySQL database...', err.message);
    setTimeout(initSystemData, 3000);
  }
}
initSystemData();

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบก่อนทำรายการ' });
    try {
      const decoded = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
      req.user = decoded;
      if (allowedRoles.length && !allowedRoles.includes(decoded.role)) return res.status(403).json({ message: 'ระดับสิทธิ์ของคุณไม่สามารถทำรายการนี้ได้' });
      next();
    } catch (error) {
      return res.status(401).json({ message: 'Session หมดอายุ กรุณาเข้าสู่ระบบใหม่' });
    }
  };
};

// Health Check
app.get('/api/health', (req, res) => res.json({ status: 'ok', port: PORT }));

// สมัครสมาชิก (Register)
app.post('/api/auth/register', async (req, res) => {
  const { username, password, full_name } = req.body;
  if (!username || !password || !full_name) {
    return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบทุกช่อง' });
  }
  const cleanUser = username.trim();
  try {
    const [existing] = await pool.query('SELECT id FROM users WHERE username = ?', [cleanUser]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'ชื่อผู้ใช้งานนี้ถูกใช้ไปแล้ว กรุณาใช้ชื่ออื่น' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (username, password, full_name, role, last_login) VALUES (?, ?, ?, ?, NOW())',
      [cleanUser, hashedPassword, full_name.trim(), 'customer']
    );
    await logActivity('REGISTER', cleanUser, cleanUser, `สมัครสมาชิกใหม่ชื่อ "${full_name.trim()}" (สิทธิ์เริ่มต้น: customer)`);
    const userObj = { id: result.insertId, username: cleanUser, full_name: full_name.trim(), role: 'customer' };
    const token = jwt.sign(userObj, JWT_SECRET, { expiresIn: '1d' });
    res.status(201).json({ message: 'สมัครสมาชิกสำเร็จ', token, user: userObj });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: `สมัครสมาชิกไม่สำเร็จ: ${err.message}` });
  }
});

// เข้าสู่ระบบ (Login)
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'กรุณากรอกชื่อผู้ใช้งานและรหัสผ่าน' });
  }
  const cleanUser = username.trim();
  try {
    const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [cleanUser]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'ไม่พบชื่อผู้ใช้งานนี้ในระบบ' });
    }
    const user = users[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'รหัสผ่านไม่ถูกต้อง' });
    }
    await pool.query('UPDATE users SET last_login = NOW() WHERE id = ?', [user.id]);
    await logActivity('LOGIN', user.username, user.username, `เข้าสู่ระบบสำเร็จ (ระดับสิทธิ์: ${user.role})`);
    const userObj = { id: user.id, username: user.username, full_name: user.full_name, role: user.role };
    const token = jwt.sign(userObj, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: userObj });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: `เข้าสู่ระบบขัดข้อง: ${err.message}` });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const { category } = req.query;
    const [rows] = (category && category !== 'ทั้งหมด')
      ? await pool.query('SELECT * FROM products WHERE category = ? ORDER BY id DESC', [category])
      : await pool.query('SELECT * FROM products ORDER BY id DESC');
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/products', authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  const { name, category, material_size, price, stock, description, image_url } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO products (name, category, material_size, price, stock, description, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, category, material_size, price, stock, description, image_url || 'https://placehold.co/600x450/F5F2EB/1C1917?text=ATELIER+BAG']
    );
    res.status(201).json({ id: result.insertId, message: 'เพิ่มรายการกระเป๋าใหม่สำเร็จ' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.put('/api/products/:id', authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  const { name, category, material_size, price, stock, description, image_url } = req.body;
  try {
    await pool.query(
      'UPDATE products SET name = ?, category = ?, material_size = ?, price = ?, stock = ?, description = ?, image_url = ? WHERE id = ?',
      [name, category, material_size, price, stock, description, image_url || 'https://placehold.co/600x450/F5F2EB/1C1917?text=ATELIER+BAG', req.params.id]
    );
    res.json({ message: 'แก้ไขข้อมูลและรายละเอียดกระเป๋าเรียบร้อยแล้ว' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.patch('/api/products/:id/stock', authorizeRoles('SuperAdmin', 'Admin', 'staff'), async (req, res) => {
  try {
    await pool.query('UPDATE products SET stock = ? WHERE id = ?', [req.body.stock, req.params.id]);
    res.json({ message: 'อัปเดตจำนวนสต็อกเรียบร้อยแล้ว' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.delete('/api/products/:id', authorizeRoles('SuperAdmin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
    res.json({ message: 'ลบรายการสินค้าเรียบร้อยแล้ว' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Coupons API
app.get('/api/coupons/active', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, code, description, discount_type, discount_value, min_spend, usage_limit, used_count FROM coupons WHERE is_active = 1 AND used_count < usage_limit ORDER BY id DESC');
    res.json(rows);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/coupons/validate', async (req, res) => {
  const { code, subtotal } = req.body;
  if (!code || !code.trim()) return res.status(400).json({ message: 'กรุณากรอกรหัสคูปองส่วนลด' });
  try {
    const [rows] = await pool.query('SELECT * FROM coupons WHERE code = ?', [code.trim().toUpperCase()]);
    if (rows.length === 0) return res.status(404).json({ message: 'ไม่พบรหัสคูปองส่วนลดนี้' });
    const coupon = rows[0];
    if (!coupon.is_active) return res.status(400).json({ message: 'คูปองนี้ถูกปิดใช้งานชั่วคราว' });
    if (coupon.used_count >= coupon.usage_limit) return res.status(400).json({ message: 'สิทธิ์การใช้คูปองนี้เต็มแล้ว' });
    if (Number(subtotal) < Number(coupon.min_spend)) {
      return res.status(400).json({ message: `ยอดสั่งซื้อขั้นต่ำสำหรับโค้ดนี้คือ ฿${Number(coupon.min_spend).toLocaleString()}` });
    }
    let discountAmount = coupon.discount_type === 'percent'
      ? Math.round((Number(subtotal) * Number(coupon.discount_value)) / 100)
      : Number(coupon.discount_value);
    discountAmount = Math.min(discountAmount, Number(subtotal));
    res.json({
      coupon,
      discountAmount,
      finalTotal: Number(subtotal) - discountAmount,
      message: `ใช้โค้ด ${coupon.code} สำเร็จ! ประหยัดไป ฿${discountAmount.toLocaleString()}`
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/coupons', authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  const { code, description, discount_type, discount_value, min_spend, usage_limit } = req.body;
  if (!code || !description || !discount_value) return res.status(400).json({ message: 'กรุณากรอกข้อมูลคูปองให้ครบถ้วน' });
  try {
    const cleanCode = code.trim().toUpperCase();
    const [existing] = await pool.query('SELECT id FROM coupons WHERE code = ?', [cleanCode]);
    if (existing.length > 0) return res.status(400).json({ message: 'รหัสคูปองนี้มีอยู่ในระบบแล้ว' });
    await pool.query(
      'INSERT INTO coupons (code, description, discount_type, discount_value, min_spend, usage_limit, is_active) VALUES (?, ?, ?, ?, ?, ?, 1)',
      [cleanCode, description, discount_type || 'fixed', discount_value, min_spend || 0, usage_limit || 100]
    );
    await logActivity('ROLE_CHANGE', req.user.username, cleanCode, `สร้างคูปองส่วนลดใหม่ "${cleanCode}" (${description})`);
    res.status(201).json({ message: 'สร้างคูปองส่วนลดเรียบร้อยแล้ว' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.patch('/api/coupons/:id/toggle', authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT code, is_active FROM coupons WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'ไม่พบคูปอง' });
    const nextState = rows[0].is_active ? 0 : 1;
    await pool.query('UPDATE coupons SET is_active = ? WHERE id = ?', [nextState, req.params.id]);
    await logActivity('ROLE_CHANGE', req.user.username, rows[0].code, `${nextState ? 'เปิด' : 'ปิด'}ใช้งานคูปอง "${rows[0].code}"`);
    res.json({ message: 'อัปเดตสถานะคูปองเรียบร้อยแล้ว' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.delete('/api/coupons/:id', authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT code FROM coupons WHERE id = ?', [req.params.id]);
    await pool.query('DELETE FROM coupons WHERE id = ?', [req.params.id]);
    if (rows.length > 0) {
      await logActivity('ROLE_CHANGE', req.user.username, rows[0].code, `ลบคูปองส่วนลด "${rows[0].code}" ออกจากระบบ`);
    }
    res.json({ message: 'ลบคูปองเรียบร้อยแล้ว' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Orders API
app.post('/api/orders', async (req, res) => {
  const { items, total_amount, user, coupon_code, shipping_address, payment_method, recipient_name, recipient_phone } = req.body;
  if (!items || items.length === 0) return res.status(400).json({ message: 'ไม่มีสินค้าในรายการสั่งซื้อ' });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const baseName = recipient_name || user?.full_name || 'ลูกค้าทั่วไป (Guest)';
    const customerLabel = coupon_code ? `${baseName} [ใช้คูปอง: ${coupon_code}]` : baseName;
    const fullAddress = recipient_phone ? `โทร: ${recipient_phone} | ${shipping_address || '-'}` : (shipping_address || '-');

    const [orderRes] = await conn.query(
      'INSERT INTO orders (user_id, customer_name, shipping_address, payment_method, total_amount, status) VALUES (?, ?, ?, ?, ?, ?)',
      [user?.id || null, customerLabel, fullAddress, payment_method || 'เก็บเงินปลายทาง (COD)', total_amount, 'รอจัดส่ง']
    );
    const orderId = orderRes.insertId;
    for (const item of items) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, product_name, category, quantity, price) VALUES (?, ?, ?, ?, ?, ?)',
        [orderId, item.id, item.name, item.category, item.qty, item.price]
      );
      await conn.query('UPDATE products SET stock = GREATEST(stock - ?, 0) WHERE id = ?', [item.qty, item.id]);
    }
    if (coupon_code) {
      await conn.query('UPDATE coupons SET used_count = used_count + 1 WHERE code = ?', [coupon_code]);
    }
    await conn.commit();
    res.status(201).json({ orderId, message: 'บันทึกคำสั่งซื้อเรียบร้อยแล้ว' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ message: err.message });
  } finally { conn.release(); }
});

app.get('/api/orders/track', async (req, res) => {
  try {
    const [orders] = await pool.query('SELECT id, customer_name, shipping_address, payment_method, total_amount, status, cancel_reason, created_at FROM orders ORDER BY id DESC LIMIT 50');
    const [orderItems] = await pool.query('SELECT * FROM order_items');
    const [reviews] = await pool.query('SELECT * FROM order_reviews');
    res.json(orders.map(o => {
      const rev = reviews.find(r => r.order_id === o.id);
      return {
        ...o,
        items: orderItems.filter(i => i.order_id === o.id),
        review: rev ? {
          ...rev,
          display_name: rev.is_anonymous ? 'ผู้ซื้อไม่ระบุตัวตน (ซ่อนชื่อบัญชี)' : rev.customer_name
        } : null
      };
    }));
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.post('/api/orders/:id/cancel', async (req, res) => {
  const { reason } = req.body;
  if (!reason || !reason.trim()) return res.status(400).json({ message: 'กรุณาระบุเหตุผลในการยกเลิกคำสั่งซื้อ' });
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [orders] = await conn.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (orders.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: 'ไม่พบคำสั่งซื้อ' });
    }
    const order = orders[0];
    if (['กำลังจัดส่ง', 'จัดส่งสำเร็จ', 'ยกเลิกคำสั่งซื้อ'].includes(order.status)) {
      await conn.rollback();
      return res.status(400).json({ message: `ไม่สามารถยกเลิกได้ เนื่องจากออเดอร์อยู่ในสถานะ "${order.status}"` });
    }

    await conn.query('UPDATE orders SET status = ?, cancel_reason = ? WHERE id = ?', ['ยกเลิกคำสั่งซื้อ', reason.trim(), req.params.id]);
    const [items] = await conn.query('SELECT product_id, quantity FROM order_items WHERE order_id = ?', [req.params.id]);
    for (const item of items) {
      if (item.product_id) {
        await conn.query('UPDATE products SET stock = stock + ? WHERE id = ?', [item.quantity, item.product_id]);
      }
    }
    await conn.commit();
    await logActivity('ROLE_CHANGE', order.customer_name.split('[')[0].trim(), `ORD-${order.id}`, `ลูกค้ายกเลิกออเดอร์ #ORD-${String(order.id).padStart(4, '0')} เหตุผล: ${reason.trim()}`);
    res.json({ message: 'ยกเลิกคำสั่งซื้อและคืนสต็อกสินค้าเรียบร้อยแล้ว' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ message: err.message });
  } finally { conn.release(); }
});

app.post('/api/orders/:id/review', async (req, res) => {
  const { product_rating, product_comment, delivery_rating, delivery_comment, is_anonymous } = req.body;
  try {
    const [orders] = await pool.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (orders.length === 0) return res.status(404).json({ message: 'ไม่พบคำสั่งซื้อ' });
    const order = orders[0];
    if (order.status === 'ยกเลิกคำสั่งซื้อ') {
      return res.status(400).json({ message: 'ไม่สามารถรีวิวคำสั่งซื้อที่ถูกยกเลิกได้' });
    }

    const rawCustomer = order.customer_name.split('[')[0].trim();
    const anonFlag = is_anonymous ? 1 : 0;
    const pRate = Math.min(5, Math.max(1, Number(product_rating) || 5));
    const dRate = Math.min(5, Math.max(1, Number(delivery_rating) || 5));

    await pool.query(
      `INSERT INTO order_reviews (order_id, customer_name, is_anonymous, product_rating, product_comment, delivery_rating, delivery_comment)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
       is_anonymous = VALUES(is_anonymous),
       product_rating = VALUES(product_rating),
       product_comment = VALUES(product_comment),
       delivery_rating = VALUES(delivery_rating),
       delivery_comment = VALUES(delivery_comment)`,
      [order.id, rawCustomer, anonFlag, pRate, product_comment || '', dRate, delivery_comment || '']
    );

    const actorLog = anonFlag ? 'ผู้ซื้อไม่ระบุตัวตน' : rawCustomer;
    await logActivity('ROLE_CHANGE', actorLog, `ORD-${order.id}`, `รีวิวออเดอร์ #ORD-${String(order.id).padStart(4, '0')} (สินค้า ${pRate}★ / จัดส่ง ${dRate}★)`);
    res.status(201).json({ message: 'บันทึกคะแนนรีวิวเรียบร้อยแล้ว!' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.patch('/api/orders/:id/status', authorizeRoles('SuperAdmin'), async (req, res) => {
  try {
    await pool.query('UPDATE orders SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
    await logActivity('ROLE_CHANGE', req.user.username, `ORD-${req.params.id}`, `อัปเดตสถานะออเดอร์ #ORD-${String(req.params.id).padStart(4, '0')} เป็น "${req.body.status}"`);
    res.json({ message: 'อัปเดตสถานะคำสั่งซื้อสำเร็จ' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.delete('/api/orders/:id', authorizeRoles('SuperAdmin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM orders WHERE id = ?', [req.params.id]);
    await logActivity('ROLE_CHANGE', req.user.username, `ORD-${req.params.id}`, `ลบคำสั่งซื้อ #ORD-${String(req.params.id).padStart(4, '0')} ออกจากระบบ`);
    res.json({ message: 'ลบคำสั่งซื้อเรียบร้อยแล้ว' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.get('/api/dashboard', authorizeRoles('SuperAdmin', 'Admin', 'staff'), async (req, res) => {
  try {
    const [[salesSummary]] = await pool.query("SELECT COALESCE(SUM(CASE WHEN status != 'ยกเลิกคำสั่งซื้อ' THEN total_amount ELSE 0 END), 0) AS total_revenue, COUNT(id) AS total_orders FROM orders");
    const [[userSummary]] = await pool.query('SELECT COUNT(id) AS total_users FROM users');
    const [bestSellers] = await pool.query('SELECT product_id, product_name, category, SUM(quantity) AS total_sold, SUM(quantity * price) AS revenue FROM order_items GROUP BY product_id, product_name, category ORDER BY total_sold DESC, revenue DESC LIMIT 5');
    const [orders] = await pool.query('SELECT * FROM orders ORDER BY id DESC LIMIT 50');
    const [orderItems] = await pool.query('SELECT * FROM order_items');
    const [users] = await pool.query('SELECT id, username, full_name, role, last_login, created_at FROM users ORDER BY id ASC');
    const [activityLogs] = await pool.query('SELECT * FROM activity_logs ORDER BY id DESC LIMIT 50');
    const [coupons] = await pool.query('SELECT * FROM coupons ORDER BY id DESC');
    const [reviews] = await pool.query('SELECT * FROM order_reviews ORDER BY id DESC');

    const enrichedReviews = reviews.map(r => ({
      ...r,
      customer_name: r.is_anonymous ? 'ผู้ซื้อไม่ระบุตัวตน (ซ่อนชื่อบัญชี)' : r.customer_name,
      items: orderItems.filter(i => i.order_id === r.order_id)
    }));

    res.json({
      summary: { total_revenue: Number(salesSummary.total_revenue), total_orders: salesSummary.total_orders, total_users: userSummary.total_users },
      bestSellers,
      orders: orders.map(o => ({ ...o, items: orderItems.filter(i => i.order_id === o.id) })),
      users,
      activityLogs,
      coupons,
      reviews: enrichedReviews
    });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.patch('/api/users/:id/role', authorizeRoles('SuperAdmin'), async (req, res) => {
  try {
    const [targetRows] = await pool.query('SELECT username, role FROM users WHERE id = ?', [req.params.id]);
    if (targetRows.length === 0) return res.status(404).json({ message: 'ไม่พบผู้ใช้งาน' });
    const target = targetRows[0];
    await pool.query('UPDATE users SET role = ? WHERE id = ?', [req.body.role, req.params.id]);
    await logActivity('ROLE_CHANGE', req.user.username, target.username, `เปลี่ยนสิทธิ์ของ "${target.username}" จาก ${target.role} เป็น ${req.body.role}`);
    res.json({ message: 'อัปเดตระดับสิทธิ์ผู้ใช้งานสำเร็จ' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.delete('/api/users/:id', authorizeRoles('SuperAdmin', 'Admin'), async (req, res) => {
  try {
    const targetId = Number(req.params.id);
    if (targetId === req.user.id) return res.status(400).json({ message: 'ไม่สามารถลบบัญชีของตัวเองที่กำลังใช้งานอยู่ได้' });
    const [targetRows] = await pool.query('SELECT username, full_name, role FROM users WHERE id = ?', [targetId]);
    if (targetRows.length === 0) return res.status(404).json({ message: 'ไม่พบผู้ใช้งานที่ต้องการลบ' });
    const target = targetRows[0];
    if (req.user.role === 'Admin' && target.role === 'SuperAdmin') {
      return res.status(403).json({ message: 'สิทธิ์ Admin ไม่สามารถลบบัญชี SuperAdmin ได้' });
    }
    await pool.query('DELETE FROM users WHERE id = ?', [targetId]);
    await logActivity('ROLE_CHANGE', req.user.username, target.username, `ลบบัญชีสมาชิก "${target.full_name}" (${target.username} - ${target.role}) ออกจากระบบ`);
    res.json({ message: 'ลบบัญชีสมาชิกเรียบร้อยแล้ว' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

app.listen(PORT, () => console.log(`ATELIER BAG Backend running on port ${PORT}`));
