const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function init() {
  // Connect without database first to create it
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  });

  const sql = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8');
  const statements = sql.split(';').filter(s => s.trim());

  for (const stmt of statements) {
    try {
      await conn.execute(stmt.trim() + ';');
    } catch (err) {
      console.error('SQL Error:', err.message);
    }
  }

  console.log('Database initialized successfully!');
  await conn.end();
  process.exit(0);
}

init().catch(err => {
  console.error('Init failed:', err);
  process.exit(1);
});
