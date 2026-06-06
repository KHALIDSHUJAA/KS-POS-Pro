const { ipcMain } = require('electron')
const { getDb } = require('../db')

// ── الفئات ──
ipcMain.handle('categories:getAll', async () => {
  return getDb().prepare('SELECT * FROM categories ORDER BY sort_order').all()
})

ipcMain.handle('categories:create', async (_, data) => {
  try {
    const r = getDb().prepare('INSERT INTO categories (name, color) VALUES (?, ?)').run(data.name, data.color || '#10b981')
    return { success: true, id: r.lastInsertRowid }
  } catch (e) { return { success: false, message: e.message } }
})

ipcMain.handle('categories:update', async (_, data) => {
  try {
    getDb().prepare('UPDATE categories SET name=?, color=? WHERE id=?').run(data.name, data.color, data.id)
    return { success: true }
  } catch (e) { return { success: false, message: e.message } }
})

ipcMain.handle('categories:delete', async (_, id) => {
  try {
    getDb().prepare('DELETE FROM categories WHERE id=?').run(id)
    return { success: true }
  } catch (e) { return { success: false, message: e.message } }
})

// ── المنتجات ──
ipcMain.handle('products:getAll', async (_, filters = {}) => {
  let sql = `
    SELECT p.*, c.name as category_name, c.color as category_color
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = 1
  `
  const params = []
  if (filters.category_id) { sql += ' AND p.category_id = ?'; params.push(filters.category_id) }
  if (filters.search)      { sql += ' AND (p.name LIKE ? OR p.barcode LIKE ?)'; params.push(`%${filters.search}%`, `%${filters.search}%`) }
  sql += ' ORDER BY p.name'
  return getDb().prepare(sql).all(...params)
})

ipcMain.handle('products:search', async (_, query) => {
  return getDb().prepare(`
    SELECT p.*, c.name as category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE p.is_active = 1 AND (p.name LIKE ? OR p.barcode = ?)
    LIMIT 20
  `).all(`%${query}%`, query)
})

ipcMain.handle('products:getById', async (_, id) => {
  return getDb().prepare('SELECT * FROM products WHERE id = ?').get(id)
})

ipcMain.handle('products:create', async (_, data) => {
  try {
    const r = getDb().prepare(`
      INSERT INTO products (barcode, name, image, category_id, color, size, price, cost, stock, min_stock)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(data.barcode||null, data.name, data.image||null, data.category_id||null, data.color||null, data.size||null,
           data.price, data.cost||0, data.stock||0, data.min_stock||5)
    return { success: true, id: r.lastInsertRowid }
  } catch (e) { return { success: false, message: e.message } }
})

ipcMain.handle('products:update', async (_, data) => {
  try {
    getDb().prepare(`
      UPDATE products SET barcode=?, name=?, image=?, category_id=?, color=?, size=?,
      price=?, cost=?, stock=?, min_stock=? WHERE id=?
    `).run(data.barcode||null, data.name, data.image||null, data.category_id||null, data.color||null, data.size||null,
           data.price, data.cost||0, data.stock||0, data.min_stock||5, data.id)
    return { success: true }
  } catch (e) { return { success: false, message: e.message } }
})

ipcMain.handle('products:delete', async (_, id) => {
  try {
    getDb().prepare('UPDATE products SET is_active = 0 WHERE id = ?').run(id)
    return { success: true }
  } catch (e) { return { success: false, message: e.message } }
})

ipcMain.handle('products:import', async (_, rows) => {
  const db = getDb()
  const ins = db.prepare(`
    INSERT OR REPLACE INTO products (barcode, name, price, cost, stock)
    VALUES (?, ?, ?, ?, ?)
  `)
  const insertMany = db.transaction((rows) => {
    let count = 0
    for (const r of rows) {
      ins.run(r.barcode||null, r.name, parseFloat(r.price)||0, parseFloat(r.cost)||0, parseInt(r.stock)||0)
      count++
    }
    return count
  })
  try {
    const count = insertMany(rows)
    return { success: true, count }
  } catch (e) { return { success: false, message: e.message } }
})
