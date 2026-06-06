const Database = require('better-sqlite3')
const path = require('path')
const { app } = require('electron')
const bcrypt = require('bcryptjs')

let db

function getDbPath() {
  const userDataPath = app.isPackaged
    ? app.getPath('userData')
    : path.join(__dirname, '../../')
  return path.join(userDataPath, 'ks_pos_pro.db')
}

function getDb() {
  if (!db) throw new Error('Database not initialized')
  return db
}

function initDatabase() {
  const dbPath = getDbPath()
  db = new Database(dbPath)

  // تفعيل الـ WAL mode لأداء أفضل
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')

  // ── إنشاء الجداول ──
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT,
      role TEXT DEFAULT 'cashier',
      permissions TEXT DEFAULT '["pos"]',
      security_question TEXT,
      security_answer TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      color TEXT DEFAULT '#10b981',
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      barcode TEXT UNIQUE,
      name TEXT NOT NULL,
      image TEXT,
      category_id INTEGER REFERENCES categories(id),
      color TEXT,
      size TEXT,
      price REAL NOT NULL DEFAULT 0,
      cost REAL DEFAULT 0,
      stock INTEGER DEFAULT 0,
      min_stock INTEGER DEFAULT 5,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT,
      credit_limit REAL DEFAULT 0,
      balance REAL DEFAULT 0,
      type TEXT DEFAULT 'cash',
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS suppliers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT,
      address TEXT,
      balance REAL DEFAULT 0,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_number TEXT UNIQUE NOT NULL,
      customer_id INTEGER REFERENCES customers(id),
      user_id INTEGER REFERENCES users(id),
      type TEXT DEFAULT 'sale',
      payment_method TEXT DEFAULT 'cash',
      subtotal REAL DEFAULT 0,
      discount REAL DEFAULT 0,
      total REAL DEFAULT 0,
      paid REAL DEFAULT 0,
      remaining REAL DEFAULT 0,
      notes TEXT,
      status TEXT DEFAULT 'completed',
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS invoice_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id INTEGER REFERENCES invoices(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id),
      product_name TEXT,
      price REAL,
      cost REAL DEFAULT 0,
      quantity REAL,
      discount REAL DEFAULT 0,
      total REAL
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      invoice_id INTEGER REFERENCES invoices(id),
      customer_id INTEGER REFERENCES customers(id),
      supplier_id INTEGER REFERENCES suppliers(id),
      amount REAL,
      method TEXT,
      user_id INTEGER REFERENCES users(id),
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      amount REAL,
      user_id INTEGER REFERENCES users(id),
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      action TEXT,
      details TEXT,
      created_at TEXT DEFAULT (datetime('now','localtime'))
    );
  `)

  // فحص وإضافة أعمدة سؤال الأمان وصلاحيات المستخدم إذا لم تكن موجودة
  const tableInfo = db.pragma('table_info(users)')
  const hasSecurityQ = tableInfo.some(col => col.name === 'security_question')
  const hasPermissions = tableInfo.some(col => col.name === 'permissions')
  if (!hasSecurityQ || !hasPermissions) {
    db.pragma('foreign_keys = OFF')
    if (!hasSecurityQ) {
      db.exec('ALTER TABLE users ADD COLUMN security_question TEXT;')
      db.exec('ALTER TABLE users ADD COLUMN security_answer TEXT;')
    }
    if (!hasPermissions) {
      // الكاشير القديم نجعله pos افتراضياً
      db.exec('ALTER TABLE users ADD COLUMN permissions TEXT DEFAULT \'["pos"]\';')
    }
    db.pragma('foreign_keys = ON')
  }

  // فحص وإضافة supplier_id لجدول الدفعات
  const paymentsInfo = db.pragma('table_info(payments)')
  if (!paymentsInfo.some(col => col.name === 'supplier_id')) {
    db.exec('ALTER TABLE payments ADD COLUMN supplier_id INTEGER REFERENCES suppliers(id);')
  }

  // فحص وإضافة حقل الصورة لجدول المنتجات
  const prodInfo = db.pragma('table_info(products)')
  if (!prodInfo.some(col => col.name === 'image')) {
    db.exec('ALTER TABLE products ADD COLUMN image TEXT;')
  }

  // ── بيانات افتراضية ──
  seedDefaults()

  console.log('✅ Database initialized at:', dbPath)
  return db
}

function seedDefaults() {
  // إعدادات افتراضية
  const insertSetting = db.prepare(`
    INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)
  `)
  const defaults = [
    ['store_name', 'محلات أبو علاء'],
    ['store_phone', '07700000000'],
    ['store_address', 'العراق'],
    ['currency', 'IQD'],
    ['currency_symbol', 'د.ع'],
    ['invoice_footer', 'شكراً لتعاملكم معنا'],
    ['tax_rate', '0'],
    ['theme', 'dark'],
    ['autostart', '1'],
    ['is_fullscreen', '1'],
  ]
  defaults.forEach(([k, v]) => insertSetting.run(k, v))

  // مستخدم admin افتراضي
  const existing = db.prepare('SELECT id, security_question, permissions FROM users WHERE username = ?').get('admin')
  if (!existing) {
    const hash = bcrypt.hashSync('admin123', 10)
    db.prepare(`
      INSERT INTO users (username, password_hash, full_name, role, permissions, security_question, security_answer)
      VALUES ('admin', ?, 'المدير', 'admin', '["all"]', 'ما هو لونك المفضل؟', 'أخضر')
    `).run(hash)
  } else {
    if (!existing.security_question) {
      db.prepare(`UPDATE users SET security_question = 'ما هو لونك المفضل؟', security_answer = 'أخضر' WHERE username = 'admin'`).run()
    }
    if (!existing.permissions) {
      db.prepare(`UPDATE users SET permissions = '["all"]' WHERE username = 'admin'`).run()
    }
  }

  // فئات افتراضية
  const catCount = db.prepare('SELECT COUNT(*) as c FROM categories').get()
  if (catCount.c === 0) {
    const cats = [
      ['موبايلات', '#10b981'],
      ['اكسسوارات', '#f59e0b'],
      ['شواحن', '#10b981'],
      ['سماعات', '#ef4444'],
    ]
    const ins = db.prepare('INSERT INTO categories (name, color) VALUES (?, ?)')
    cats.forEach(([n, c]) => ins.run(n, c))
  }

  // منتجات تجريبية
  const prodCount = db.prepare('SELECT COUNT(*) as c FROM products').get()
  if (prodCount.c === 0) {
    const prods = [
      ['8901234567890', 'Samsung Galaxy A54', 1, '6.4 إنش', 'أسود', 450000, 380000, 10],
      ['8901234567891', 'iPhone 15',          1, '6.1 إنش', 'أبيض', 1200000, 1050000, 5],
      ['8901234567892', 'كيس حماية iPhone',   2, 'عام',     'شفاف', 15000, 8000, 50],
      ['8901234567893', 'شاحن 65W',           3, 'عام',     'أبيض', 25000, 15000, 30],
      ['8901234567894', 'سماعة بلوتوث',       4, 'عام',     'أسود', 85000, 60000, 15],
    ]
    const ins = db.prepare(`
      INSERT INTO products (barcode, name, category_id, size, color, price, cost, stock)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    prods.forEach(p => ins.run(...p))
  }
}

module.exports = { initDatabase, getDb }
