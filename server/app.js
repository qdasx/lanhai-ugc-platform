const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');

// Optional: ffmpeg for mp4 faststart (move moov to head for instant streaming)
let ffmpegPath = null;
try { ffmpegPath = require('ffmpeg-static'); } catch (_) {}

const os = require('os');

function faststartVideo(filePath) {
  if (!ffmpegPath || !filePath || !fs.existsSync(filePath)) return;
  const tmp = path.join(os.tmpdir(), path.basename(filePath) + '.fs.mp4');
  execFile(ffmpegPath, ['-y', '-i', filePath, '-c', 'copy', '-movflags', '+faststart', tmp], (err) => {
    if (err) return;
    try {
      const stat = fs.statSync(tmp);
      if (stat.size > 0) { fs.renameSync(tmp, filePath); }
      else fs.unlinkSync(tmp);
    } catch (_) {}
  });
}

const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + ext);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    cb(null, /jpeg|jpg|png|gif|webp|svg/i.test(path.extname(file.originalname).toLowerCase()));
  }
});

// Multer for videos (larger size)
const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'uploads', 'videos')),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.mp4';
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + ext);
  }
});
const uploadVideo = multer({
  storage: videoStorage,
  limits: { fileSize: 300 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    cb(null, /mp4|webm|mov|m4v|avi|mkv/i.test(path.extname(file.originalname).toLowerCase()));
  }
});

// Multer for cases: photo -> uploads/, video -> uploads/videos/
const caseStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = file.fieldname === 'video' ? path.join(__dirname, 'uploads', 'videos') : uploadsDir;
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || (file.fieldname === 'video' ? '.mp4' : '.jpg');
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + ext);
  }
});
const uploadCase = multer({
  storage: caseStorage,
  limits: { fileSize: 300 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    cb(null, /jpeg|jpg|png|gif|webp|svg|mp4|webm|mov|m4v|avi|mkv/i.test(path.extname(file.originalname).toLowerCase()));
  }
});

// Helper: handle base64 photo upload
function saveBase64Image(base64Str) {
  if (!base64Str || !base64Str.startsWith('data:image')) return null;
  const matches = base64Str.match(/^data:image\/(\w+);base64,(.+)$/);
  if (!matches) return null;
  const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
  const filename = Date.now() + '-' + Math.round(Math.random() * 1E9) + '.' + ext;
  fs.writeFileSync(path.join(uploadsDir, filename), matches[2], 'base64');
  return '/uploads/' + filename;
}

// ---- Auth ----
app.post('/api/login', (req, res) => {
  const row = db.prepare("SELECT value FROM settings WHERE key='adminPassword'").get();
  const pwd = row ? row.value : 'admin123';
  if (req.body.password === pwd) return res.json({ ok: true });
  res.status(401).json({ ok: false, error: '密码错误' });
});

// ---- Creators ----
app.get('/api/creators', (req, res) => {
  try {
    const { status } = req.query;
    let sql = 'SELECT * FROM creators';
    let params = [];
    if (status) { sql += ' WHERE status=?'; params.push(status); }
    sql += ' ORDER BY created_at DESC';
    res.json(db.prepare(sql).all(...params));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Public: creator registration (self-service)
app.post('/api/creators/register', upload.single('photo'), (req, res) => {
  try {
    const { name, country, type, role, price, email, phone, wechat, bio, portfolio, photo: base64Photo } = req.body;
    if (!name || !email) return res.status(400).json({ error: '姓名和邮箱为必填' });

    let photo = req.file ? '/uploads/' + req.file.filename : null;
    if (!photo) photo = saveBase64Image(base64Photo);
    if (!photo) photo = '/uploads/avatar-1.jpg';

    const result = db.prepare(
      "INSERT INTO creators (name, country, type, role, price, photo, email, phone, wechat, bio, portfolio, status) VALUES (?,?,?,?,?,?,?,?,?,?,?,'待审核')"
    ).run(name, country || '美国', type || '种草视频', role || '素人', price || 39.9, photo, email, phone || '', wechat || '', bio || '', portfolio || '');
    res.json({ ok: true, id: result.lastInsertRowid, message: '入驻申请已提交，请等待审核' });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Admin: add creator
app.post('/api/creators', upload.single('photo'), (req, res) => {
  try {
    const { name, country, type, role, price, email, phone, wechat, bio, portfolio, photo: base64Photo } = req.body;
    let photo = req.file ? '/uploads/' + req.file.filename : null;
    if (!photo) photo = saveBase64Image(base64Photo);
    if (!photo) photo = '/uploads/avatar-1.jpg';

    const result = db.prepare(
      "INSERT INTO creators (name, country, type, role, price, photo, email, phone, wechat, bio, portfolio, status) VALUES (?,?,?,?,?,?,?,?,?,?,?,'已入驻')"
    ).run(name, country, type, role, price, photo, email || '', phone || '', wechat || '', bio || '', portfolio || '');
    res.json({ id: result.lastInsertRowid, name, country, type, role, price, photo });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Admin: update creator
app.put('/api/creators/:id', upload.single('photo'), (req, res) => {
  try {
    const { name, country, type, role, price, email, phone, wechat, bio, portfolio, status, photo: base64Photo } = req.body;
    let photo = req.file ? '/uploads/' + req.file.filename : null;
    if (!photo) photo = saveBase64Image(base64Photo);

    if (photo) {
      db.prepare('UPDATE creators SET name=?, country=?, type=?, role=?, price=?, photo=?, email=?, phone=?, wechat=?, bio=?, portfolio=?, status=? WHERE id=?').run(name, country, type, role, price, photo, email || '', phone || '', wechat || '', bio || '', portfolio || '', status || '已入驻', req.params.id);
    } else {
      db.prepare('UPDATE creators SET name=?, country=?, type=?, role=?, price=?, email=?, phone=?, wechat=?, bio=?, portfolio=?, status=? WHERE id=?').run(name, country, type, role, price, email || '', phone || '', wechat || '', bio || '', portfolio || '', status || '已入驻', req.params.id);
    }
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Admin: approve / reject creator
app.put('/api/creators/:id/status', (req, res) => {
  try {
    const { status } = req.body;
    if (!['待审核', '已入驻', '已拒绝'].includes(status)) return res.status(400).json({ error: '无效状态' });
    db.prepare('UPDATE creators SET status=? WHERE id=?').run(status, req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/creators/:id', (req, res) => {
  try { db.prepare('DELETE FROM creators WHERE id=?').run(req.params.id); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ---- Cases (video wall) ----
app.get('/api/cases', (req, res) => {
  try {
    const { all } = req.query;
    let sql = 'SELECT * FROM cases';
    if (all !== '1') sql += ' WHERE enabled=1';
    sql += ' ORDER BY sort_order ASC, id ASC';
    res.json(db.prepare(sql).all());
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/cases', uploadCase.fields([{ name: 'photo', maxCount: 1 }, { name: 'video', maxCount: 1 }]), (req, res) => {
  try {
    const { name, type, role, price, photo: base64Photo, enabled } = req.body;
    let photo = req.files && req.files.photo && req.files.photo[0] ? '/uploads/' + req.files.photo[0].filename : null;
    if (!photo) photo = saveBase64Image(base64Photo);
    let video = null;
    if (req.files && req.files.video && req.files.video[0]) {
      video = '/uploads/videos/' + req.files.video[0].filename;
      faststartVideo(req.files.video[0].path);
    } else if (req.body.video && req.body.video.startsWith('/uploads/')) {
      video = req.body.video;
    }
    const max = db.prepare('SELECT COALESCE(MAX(sort_order),0) m FROM cases').get().m;
    const result = db.prepare(
      "INSERT INTO cases (name, photo, video, type, role, price, sort_order, enabled) VALUES (?,?,?,?,?,?,?,?)"
    ).run(name || '未命名', photo, video, type || '种草视频', role || '素人', price || 39.9, max + 1, enabled === undefined || enabled === null ? 1 : Number(enabled));
    res.json({ id: result.lastInsertRowid, ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/cases/:id', uploadCase.fields([{ name: 'photo', maxCount: 1 }, { name: 'video', maxCount: 1 }]), (req, res) => {
  try {
    const { name, type, role, price, photo: base64Photo, video: videoPath, enabled, sort_order } = req.body;
    let photo = req.files && req.files.photo && req.files.photo[0] ? '/uploads/' + req.files.photo[0].filename : null;
    if (!photo && base64Photo && base64Photo !== '') photo = saveBase64Image(base64Photo);
    let video = null;
    if (req.files && req.files.video && req.files.video[0]) {
      video = '/uploads/videos/' + req.files.video[0].filename;
      faststartVideo(req.files.video[0].path);
    } else if (videoPath !== undefined) {
      video = videoPath && videoPath !== '' ? videoPath : null;
    }
    const row = db.prepare('SELECT * FROM cases WHERE id=?').get(req.params.id);
    if (!row) return res.status(404).json({ error: '记录不存在' });
    const sets = [];
    const params = [];
    if (name !== undefined) { sets.push('name=?'); params.push(name); }
    if (photo) { sets.push('photo=?'); params.push(photo); }
    if (video !== null) { sets.push('video=?'); params.push(video); }
    if (type !== undefined) { sets.push('type=?'); params.push(type); }
    if (role !== undefined) { sets.push('role=?'); params.push(role); }
    if (price !== undefined) { sets.push('price=?'); params.push(price); }
    if (sort_order !== undefined) { sets.push('sort_order=?'); params.push(Number(sort_order)); }
    if (enabled !== undefined) { sets.push('enabled=?'); params.push(Number(enabled)); }
    if (!sets.length) return res.json({ ok: true });
    params.push(req.params.id);
    db.prepare('UPDATE cases SET ' + sets.join(', ') + ' WHERE id=?').run(...params);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/cases/:id', (req, res) => {
  try { db.prepare('DELETE FROM cases WHERE id=?').run(req.params.id); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ---- Customers ----
app.get('/api/customers', (req, res) => {
  try { res.json(db.prepare('SELECT * FROM customers ORDER BY created_at DESC').all()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/customers', (req, res) => {
  try {
    const { name, company, email, phone, wechat, status, notes } = req.body;
    const result = db.prepare('INSERT INTO customers (name, company, email, phone, wechat, status, notes) VALUES (?,?,?,?,?,?,?)').run(name, company || '', email || '', phone || '', wechat || '', status || '潜在客户', notes || '');
    res.json({ id: result.lastInsertRowid, ...req.body });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/customers/:id', (req, res) => {
  try {
    const { name, company, email, phone, wechat, status, notes } = req.body;
    db.prepare('UPDATE customers SET name=?, company=?, email=?, phone=?, wechat=?, status=?, notes=? WHERE id=?').run(name, company || '', email || '', phone || '', wechat || '', status || '潜在客户', notes || '', req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/customers/:id', (req, res) => {
  try { db.prepare('DELETE FROM customers WHERE id=?').run(req.params.id); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ---- Orders ----
app.get('/api/orders', (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT o.*, c.name AS customer_name, cr.name AS creator_name
      FROM orders o
      LEFT JOIN customers c ON o.customer_id = c.id
      LEFT JOIN creators cr ON o.creator_id = cr.id
      ORDER BY o.created_at DESC
    `).all();
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/orders', (req, res) => {
  try {
    const { customer_id, creator_id, type, quantity, total_amount, status, notes } = req.body;
    const result = db.prepare('INSERT INTO orders (customer_id, creator_id, type, quantity, total_amount, status, notes) VALUES (?,?,?,?,?,?,?)').run(customer_id, creator_id || null, type || '种草视频', quantity || 1, total_amount || 0, status || '待确认', notes || '');
    res.json({ id: result.lastInsertRowid, ...req.body });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/orders/:id', (req, res) => {
  try {
    const { customer_id, creator_id, type, quantity, total_amount, status, notes } = req.body;
    db.prepare('UPDATE orders SET customer_id=?, creator_id=?, type=?, quantity=?, total_amount=?, status=?, notes=? WHERE id=?').run(customer_id, creator_id || null, type || '种草视频', quantity || 1, total_amount || 0, status || '待确认', notes || '', req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/orders/:id', (req, res) => {
  try { db.prepare('DELETE FROM orders WHERE id=?').run(req.params.id); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ---- Feedbacks ----
app.get('/api/feedbacks', (req, res) => {
  try { res.json(db.prepare('SELECT * FROM feedbacks ORDER BY created_at DESC').all()); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/feedbacks', upload.single('avatar'), (req, res) => {
  try {
    const { text, author, avatar: base64Avatar } = req.body;
    let avatar = req.file ? '/uploads/' + req.file.filename : null;
    if (!avatar) avatar = saveBase64Image(base64Avatar);
    if (!avatar) avatar = '/uploads/avatar-1.jpg';

    const result = db.prepare('INSERT INTO feedbacks (text, author, avatar) VALUES (?,?,?)').run(text, author, avatar);
    res.json({ id: result.lastInsertRowid, text, author, avatar });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.delete('/api/feedbacks/:id', (req, res) => {
  try { db.prepare('DELETE FROM feedbacks WHERE id=?').run(req.params.id); res.json({ ok: true }); }
  catch (e) { res.status(500).json({ error: e.message }); }
});

// ---- Settings ----
app.get('/api/settings', (req, res) => {
  try {
    const rows = db.prepare('SELECT key, value FROM settings').all();
    const obj = {};
    rows.forEach(r => obj[r.key] = r.value);
    res.json(obj);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/settings', (req, res) => {
  try {
    const upsert = db.prepare('INSERT INTO settings (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value');
    for (const [key, value] of Object.entries(req.body)) upsert.run(key, value);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ---- Stats ----
app.get('/api/stats', (req, res) => {
  try {
    const creators = db.prepare('SELECT COUNT(*) as cnt FROM creators').get().cnt;
    const pending = db.prepare("SELECT COUNT(*) as cnt FROM creators WHERE status='待审核'").get().cnt;
    const customers = db.prepare('SELECT COUNT(*) as cnt FROM customers').get().cnt;
    const orders = db.prepare('SELECT COUNT(*) as cnt FROM orders').get().cnt;
    const feedbacks = db.prepare('SELECT COUNT(*) as cnt FROM feedbacks').get().cnt;
    const revenue = db.prepare("SELECT COALESCE(SUM(total_amount),0) as total FROM orders WHERE status!='已取消'").get().total;
    res.json({ creators, pending, customers, orders, feedbacks, revenue });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ---- Visit tracking ----
app.post('/api/visit', (req, res) => {
  try {
    const page = req.body.page || '/';
    const ip = req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || req.ip || '';
    const referer = req.headers['referer'] || '';
    const ua = req.headers['user-agent'] || '';
    db.prepare('INSERT INTO visits (page, ip, referer, ua) VALUES (?,?,?,?)').run(page, String(ip).slice(0,64), String(referer).slice(0,255), String(ua).slice(0,255));
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.get('/api/visits', (req, res) => {
  try {
    const total = db.prepare('SELECT COUNT(*) as cnt FROM visits').get().cnt;
    const today = db.prepare("SELECT COUNT(*) as cnt FROM visits WHERE date(visited_at)=date('now','localtime')").get().cnt;
    const yesterday = db.prepare("SELECT COUNT(*) as cnt FROM visits WHERE date(visited_at)=date('now','localtime','-1 day')").get().cnt;
    const week = db.prepare("SELECT COUNT(*) as cnt FROM visits WHERE visited_at >= datetime('now','localtime','-7 day')").get().cnt;
    const daily = db.prepare("SELECT date(visited_at) as day, COUNT(*) as cnt FROM visits GROUP BY day ORDER BY day DESC LIMIT 14").all();
    const recent = db.prepare('SELECT page, ip, referer, ua, visited_at FROM visits ORDER BY id DESC LIMIT 20').all();
    res.json({ total, today, yesterday, week, daily, recent });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ---- Upload ----
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.json({ url: '/uploads/' + req.file.filename });
});

// ---- Serve frontend static files ----
app.use(express.static(path.join(__dirname, '..')));

// ---- Start ----
app.listen(PORT, () => {
  console.log(`\n  [澜海纵横] 服务已启动!`);
  console.log(`  ─────────────────────────────`);
  console.log(`  前台: http://localhost:${PORT}/index.html`);
  console.log(`  后台: http://localhost:${PORT}/admin.html`);
  console.log(`  API:  http://localhost:${PORT}/api/creators`);
  console.log(`  ─────────────────────────────`);
  console.log(`  后台密码: admin123\n`);
});
