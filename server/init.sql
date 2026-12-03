CREATE DATABASE IF NOT EXISTS lanhai DEFAULT CHARSET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE lanhai;

DROP TABLE IF EXISTS settings;
DROP TABLE IF EXISTS feedbacks;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS creators;

CREATE TABLE creators (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  country VARCHAR(50) NOT NULL DEFAULT '美国',
  type VARCHAR(50) NOT NULL DEFAULT '种草视频',
  role VARCHAR(20) NOT NULL DEFAULT '素人',
  price DECIMAL(10,2) NOT NULL DEFAULT 39.90,
  photo VARCHAR(500) DEFAULT NULL,
  video VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  company VARCHAR(200) DEFAULT NULL,
  email VARCHAR(200) DEFAULT NULL,
  phone VARCHAR(50) DEFAULT NULL,
  wechat VARCHAR(50) DEFAULT NULL,
  status VARCHAR(20) NOT NULL DEFAULT '潜在客户',
  notes TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  creator_id INT DEFAULT NULL,
  type VARCHAR(50) NOT NULL DEFAULT '种草视频',
  quantity INT NOT NULL DEFAULT 1,
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
  status VARCHAR(20) NOT NULL DEFAULT '待确认',
  notes TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  FOREIGN KEY (creator_id) REFERENCES creators(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE feedbacks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  text TEXT NOT NULL,
  author VARCHAR(100) NOT NULL,
  avatar VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  `key` VARCHAR(100) NOT NULL UNIQUE,
  `value` TEXT DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed data
INSERT INTO creators (name, country, type, role, price, photo) VALUES
  ('威尔', '美国', '种草视频', '素人', 39.9, 'images/models/1ai-ma-li-ya.jpg'),
  ('维维', '美国', '种草视频', '素人', 39.9, 'images/models/2ai-ma-li-ya.jpg'),
  ('穆维娲', '美国', '种草视频', '素人', 39.9, 'images/models/3ai-ma-li-ya.jpg'),
  ('约纳坦', '美国', '种草视频', '素人', 39.9, 'images/models/4ai-ma-li-ya.jpg'),
  ('吉蒂', '美国', '种草视频', '素人', 39.9, 'images/models/5ai-ma-li-ya.jpg'),
  ('史蒂金', '美国', '种草视频', '素人', 39.9, 'images/models/6ai-ma-li-ya.jpg'),
  ('格里克', '美国', '种草视频', '素人', 39.9, 'images/models/7ai-ma-li-ya.jpg'),
  ('安德', '美国', '种草视频', '素人', 39.9, 'images/models/8ai-ma-li-ya.jpg'),
  ('维娜可', '美国', '种草视频', '素人', 39.9, 'images/models/9ai-ma-li-ya.jpg'),
  ('马儿科', '美国', '种草视频', '素人', 39.9, 'images/models/10ai-ma-li-ya.jpg'),
  ('艾玛莉亚', '美国', '种草视频', '素人', 39.9, 'images/models/11ai-ma-li-ya.jpg'),
  ('巴克斯', '美国', '种草视频', '素人', 39.9, 'images/models/12ai-ma-li-ya.jpg'),
  ('琼妮', '美国', '种草视频', '素人', 39.9, 'images/models/13ai-ma-li-ya.jpg'),
  ('瓦妮莎', '美国', '种草视频', '素人', 39.9, 'images/models/14ai-ma-li-ya.jpg'),
  ('巴奇', '美国', '种草视频', '素人', 39.9, 'images/models/15ai-ma-li-ya.jpg'),
  ('卢卡斯', '美国', '种草视频', '素人', 39.9, 'images/models/16ai-ma-li-ya.jpg'),
  ('内瓦多', '美国', '种草视频', '素人', 39.9, 'images/models/17ai-ma-li-ya.jpg'),
  ('瓦努', '美国', '种草视频', '素人', 39.9, 'images/models/18ai-ma-li-ya.jpg'),
  ('默克', '美国', '种草视频', '素人', 39.9, 'images/models/19ai-ma-li-ya.jpg'),
  ('耶娃', '美国', '种草视频', '素人', 39.9, 'images/models/20ai-ma-li-ya.jpg'),
  ('詹妮弗', '美国', '种草视频', '素人', 39.9, 'images/models/21ai-ma-li-ya.jpg'),
  ('詹森', '美国', '种草视频', '素人', 39.9, 'images/models/21ai-ma-li-ya.jpg');

INSERT INTO feedbacks (text, author, avatar) VALUES
('澜海纵横的创作者质量非常高，视频拍摄专业，转化效果远超预期。合作以来我们的ROI提升了3倍。', '深圳某跨境大卖 张总', '/uploads/avatar-1.jpg'),
('价格透明，服务到位。39.9美金的价格能做出这样的视频质量，真的很超值。已经长期合作了。', '广州某品牌出海 李总', '/uploads/avatar-2.jpg'),
('从选人到交片，整个流程非常顺畅。运营团队响应快，售后也很靠谱，强烈推荐。', '杭州某跨境电商 王总', '/uploads/avatar-3.jpg');

INSERT INTO settings (`key`, `value`) VALUES
('siteName', '澜海纵横'),
('slogan', '让品牌被世界看见'),
('heroTitle', '让中国品牌'),
('heroHighlight', '被世界看见'),
('heroSub', '海外种草视频 / UGC视频 / 品牌营销，一站式跨境视频营销解决方案'),
('adminPassword', 'admin123');
