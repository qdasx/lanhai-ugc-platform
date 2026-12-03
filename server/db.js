const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'data', 'lanhai.db');

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(dbPath);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS visits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    page TEXT DEFAULT '/',
    ip TEXT DEFAULT NULL,
    referer TEXT DEFAULT NULL,
    ua TEXT DEFAULT NULL,
    visited_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS cases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    photo TEXT DEFAULT NULL,
    video TEXT DEFAULT NULL,
    type TEXT DEFAULT '种草视频',
    role TEXT DEFAULT '素人',
    price REAL DEFAULT 39.9,
    sort_order INTEGER DEFAULT 0,
    enabled INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS creators (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT '美国',
    type TEXT NOT NULL DEFAULT '种草视频',
    role TEXT NOT NULL DEFAULT '素人',
    price REAL NOT NULL DEFAULT 39.9,
    photo TEXT DEFAULT NULL,
    video TEXT DEFAULT NULL,
    email TEXT DEFAULT NULL,
    phone TEXT DEFAULT NULL,
    wechat TEXT DEFAULT NULL,
    bio TEXT DEFAULT NULL,
    portfolio TEXT DEFAULT NULL,
    status TEXT NOT NULL DEFAULT '已入驻',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    company TEXT DEFAULT NULL,
    email TEXT DEFAULT NULL,
    phone TEXT DEFAULT NULL,
    wechat TEXT DEFAULT NULL,
    status TEXT NOT NULL DEFAULT '潜在客户',
    notes TEXT DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL,
    creator_id INTEGER DEFAULT NULL,
    type TEXT NOT NULL DEFAULT '种草视频',
    quantity INTEGER NOT NULL DEFAULT 1,
    total_amount REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT '待确认',
    notes TEXT DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (creator_id) REFERENCES creators(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS feedbacks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    author TEXT NOT NULL,
    avatar TEXT DEFAULT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT NOT NULL UNIQUE,
    value TEXT DEFAULT NULL
  );
`);

// Migrate existing tables — add new columns if missing
try { db.exec("ALTER TABLE creators ADD COLUMN email TEXT DEFAULT NULL"); } catch (e) {}
try { db.exec("ALTER TABLE creators ADD COLUMN phone TEXT DEFAULT NULL"); } catch (e) {}
try { db.exec("ALTER TABLE creators ADD COLUMN wechat TEXT DEFAULT NULL"); } catch (e) {}
try { db.exec("ALTER TABLE creators ADD COLUMN bio TEXT DEFAULT NULL"); } catch (e) {}
try { db.exec("ALTER TABLE creators ADD COLUMN portfolio TEXT DEFAULT NULL"); } catch (e) {}
try { db.exec("ALTER TABLE creators ADD COLUMN status TEXT NOT NULL DEFAULT '已入驻'"); } catch (e) {}

// Seed data if empty
const count = db.prepare('SELECT COUNT(*) as cnt FROM creators').get();
if (count.cnt === 0) {
  const insertCreator = db.prepare('INSERT INTO creators (name, country, type, role, price, photo, status) VALUES (?,?,?,?,?,?,?)');
  const creators = [
    ['威尔', '美国', '种草视频', '素人', 39.9, 'images/models/wei-er.jpg.jpg', '已入驻'],
    ['维维', '美国', '种草视频', '素人', 39.9, 'images/models/wei-wei.jpg.jpg', '已入驻'],
    ['穆维娲', '美国', '种草视频', '素人', 39.9, 'images/models/mu-weihua.jpg.jpg', '已入驻'],
    ['约纳坦', '美国', '种草视频', '素人', 39.9, 'images/models/yue-natan.jpg.jpg', '已入驻'],
    ['吉蒂', '美国', '种草视频', '素人', 39.9, 'images/models/ji-di.jpg.jpg', '已入驻'],
    ['史蒂金', '美国', '种草视频', '素人', 39.9, 'images/models/shi-jin.jpg.jpg', '已入驻'],
    ['格里克', '美国', '种草视频', '素人', 39.9, 'images/models/ge-li-ke.jpg.jpg', '已入驻'],
    ['安德', '美国', '种草视频', '素人', 39.9, 'images/models/an-de.jpg.jpg', '已入驻'],
    ['维娜可', '美国', '种草视频', '素人', 39.9, 'images/models/wei-na-ke.jpg.jpg', '已入驻'],
    ['马儿科', '美国', '种草视频', '素人', 39.9, 'images/models/ma-er-ke.jpg.jpg', '已入驻'],
    ['艾玛莉亚', '美国', '种草视频', '素人', 39.9, 'images/models/ai-ma-li-ya.jpg.jpg', '已入驻'],
    ['巴克斯', '美国', '种草视频', '素人', 39.9, 'images/models/ba-ke-si.jpg.jpg', '已入驻'],
    ['琼妮', '美国', '种草视频', '素人', 39.9, 'images/models/qiong-ni.jpg.jpg', '已入驻'],
    ['瓦妮莎', '美国', '种草视频', '素人', 39.9, 'images/models/wa-ni-sha.jpg.jpg', '已入驻'],
    ['巴奇', '美国', '种草视频', '素人', 39.9, 'images/models/ba-qi.jpg.jpg', '已入驻'],
    ['卢卡斯', '美国', '种草视频', '素人', 39.9, 'images/models/lu-ka-si.jpg.jpg', '已入驻'],
    ['内瓦多', '美国', '种草视频', '素人', 39.9, 'images/models/nei-wa-duo.jpg.jpg', '已入驻'],
    ['瓦努', '美国', '种草视频', '素人', 39.9, 'images/models/wa-nu.jpg.jpg', '已入驻'],
    ['默克', '美国', '种草视频', '素人', 39.9, 'images/models/mo-ke.jpg.jpg', '已入驻'],
    ['耶娃', '美国', '种草视频', '素人', 39.9, 'images/models/ye-wa.jpg.jpg', '已入驻'],
    ['詹妮弗', '美国', '种草视频', '素人', 39.9, 'images/models/zhan-ni-fu.jpg.jpg', '已入驻'],
    ['詹森', '美国', '种草视频', '素人', 39.9, 'images/models/zhan-sen.jpg.jpg', '已入驻'],
  ];
  const insertMany = db.transaction(data => { for (const c of data) insertCreator.run(...c); });
  insertMany(creators);

  const insertFb = db.prepare('INSERT INTO feedbacks (text, author, avatar) VALUES (?,?,?)');
  insertFb.run('澜海纵横的创作者质量非常高，视频拍摄专业，转化效果远超预期。合作以来我们的ROI提升了3倍。', '深圳某跨境大卖 张总', '/uploads/avatar-1.jpg');
  insertFb.run('价格透明，服务到位。39.9美金的价格能做出这样的视频质量，真的很超值。已经长期合作了。', '广州某品牌出海 李总', '/uploads/avatar-2.jpg');
  insertFb.run('从选人到交片，整个流程非常顺畅。运营团队响应快，售后也很靠谱，强烈推荐。', '杭州某跨境电商 王总', '/uploads/avatar-3.jpg');

  const insertSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?,?)');
  const settings = [
    ['siteName', '澜海纵横'],
    ['slogan', '让品牌被世界看见'],
    ['heroTitle', '让中国品牌'],
    ['heroHighlight', '被世界看见'],
    ['heroSub', '海外种草视频 / UGC视频 / 品牌营销，一站式跨境视频营销解决方案'],
    ['adminPassword', 'admin123'],
  ];
  const insertSettings = db.transaction(data => { for (const s of data) insertSetting.run(...s); });
  insertSettings(settings);
}

module.exports = db;
