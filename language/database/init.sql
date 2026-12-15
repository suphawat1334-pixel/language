SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS atelier_bag_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE atelier_bag_db;

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role ENUM('SuperAdmin', 'Admin', 'staff', 'customer') NOT NULL DEFAULT 'customer',
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    category ENUM('กระเป๋าถือ', 'กระเป๋าสะพาย', 'กระเป๋าสตางค์') NOT NULL,
    material_size VARCHAR(120) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    description TEXT,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    customer_name VARCHAR(150) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'ชำระเงินสำเร็จ',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    category VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    action_type ENUM('REGISTER', 'LOGIN', 'ROLE_CHANGE') NOT NULL,
    actor_username VARCHAR(100) NOT NULL,
    target_username VARCHAR(100) NULL,
    detail TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO products (name, category, material_size, price, stock, description, image_url) VALUES
('Lumière Structured Top-Handle', 'กระเป๋าถือ', 'หนังลูกวัวแท้ Epsom / 25 cm', 4890.00, 12, 'กระเป๋าถือทรงกล่องสุดคลาสสิก ตัดเย็บด้วยหนังลูกวัวลายเกรนละเอียด ทนทานต่อรอยขีดข่วน อะไหล่ทองแชมเปญปัดด้าน', 'https://placehold.co/600x450/F5F2EB/1C1917?text=Lumiere+Top+Handle'),
('Élan Mini Vanity Case', 'กระเป๋าถือ', 'หนังแกะแท้พรีเมียม / 19 cm', 3590.00, 18, 'กระเป๋าถือทรงกล่องขนาดกะทัดรัด ภายในบุด้วยหนังกลับนุ่มนวล มาพร้อมสายโซ่ถอดเก็บได้สำหรับถือออกงาน', 'https://placehold.co/600x450/EAE4D7/1C1917?text=Elan+Vanity+Bag'),
('Solstice Crescent Shoulder Bag', 'กระเป๋าสะพาย', 'หนังวัวแท้ Full-Grain / 28 cm', 4290.00, 22, 'กระเป๋าสะพายไหล่ทรงพระจันทร์เสี้ยว โค้งรับสรีระอย่างลงตัว ปรับระดับสายสะพายได้ทั้งแบบสั้นและครอสบอดี้', 'https://placehold.co/600x450/1C1917/E7DEC8?text=Solstice+Shoulder'),
('Vesper Quilted Chain Crossbody', 'กระเป๋าสะพาย', 'หนัง Nappa ลายควิลท์ / 22 cm', 3950.00, 7, 'กระเป๋าสะพายข้างเดินด้ายลายข้าวหลามตัด สายโซ่ร้อยหนังน้ำหนักเบา จุของจำเป็นประจำวันได้ครบถ้วน', 'https://placehold.co/600x450/D6CFC2/1C1917?text=Vesper+Crossbody'),
('Aurelia Slim Bi-Fold Wallet', 'กระเป๋าสตางค์', 'หนังวัว Saffiano / 11 x 9 cm', 1690.00, 35, 'กระเป๋าสตางค์ใบสั้นพับสองตอน ดีไซน์บางเฉียบ ช่องใส่บัตร 8 ช่อง พร้อมระบบป้องกันการสแกนบัตร RFID', 'https://placehold.co/600x450/EFECE6/57534E?text=Aurelia+Bi-Fold'),
('Monarch Zip-Around Long Wallet', 'กระเป๋าสตางค์', 'หนังลูกวัวเรียบ / 19.5 x 10 cm', 2290.00, 15, 'กระเป๋าสตางค์ใบยาวซิปรอบ เปิดกางได้กว้าง 180 องศา มีช่องซิปใส่เหรียญตรงกลางและช่องใส่ธนบัตรแยกสัดส่วน', 'https://placehold.co/600x450/292524/F5F5F4?text=Monarch+Long+Wallet');

INSERT INTO orders (user_id, customer_name, total_amount, status) VALUES
(4, 'สมาชิกวีไอพี (Customer)', 9780.00, 'ชำระเงินสำเร็จ'),
(4, 'สมาชิกวีไอพี (Customer)', 5980.00, 'ชำระเงินสำเร็จ');

INSERT INTO order_items (order_id, product_id, product_name, category, quantity, price) VALUES
(1, 1, 'Lumière Structured Top-Handle', 'กระเป๋าถือ', 2, 4890.00),
(2, 3, 'Solstice Crescent Shoulder Bag', 'กระเป๋าสะพาย', 1, 4290.00),
(2, 5, 'Aurelia Slim Bi-Fold Wallet', 'กระเป๋าสตางค์', 1, 1690.00);