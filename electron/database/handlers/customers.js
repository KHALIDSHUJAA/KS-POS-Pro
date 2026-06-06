const { ipcMain } = require('electron')
const { getDb } = require('../db')

// ════════════════════════════════════
//  العملاء
// ════════════════════════════════════
ipcMain.handle('customers:getAll', async (_, filters = {}) => {
  let sql = 'SELECT * FROM customers WHERE 1=1'
  const params = []
  if (filters.type)   { sql += ' AND type = ?'; params.push(filters.type) }
  if (filters.search) { sql += ' AND (name LIKE ? OR phone LIKE ?)'; params.push(`%${filters.search}%`, `%${filters.search}%`) }
  sql += ' ORDER BY name'
  return getDb().prepare(sql).all(...params)
})

ipcMain.handle('customers:getById', async (_, id) =>
  getDb().prepare('SELECT * FROM customers WHERE id = ?').get(id))

ipcMain.handle('customers:create', async (_, data) => {
  try {
    const r = getDb().prepare(`
      INSERT INTO customers (name, phone, credit_limit, type, notes)
      VALUES (?, ?, ?, ?, ?)
    `).run(data.name, data.phone||null, data.credit_limit||0, data.type||'cash', data.notes||null)
    return { success: true, id: r.lastInsertRowid }
  } catch (e) { return { success: false, message: e.message } }
})

ipcMain.handle('customers:update', async (_, data) => {
  try {
    getDb().prepare(`
      UPDATE customers SET name=?, phone=?, credit_limit=?, type=?, notes=? WHERE id=?
    `).run(data.name, data.phone||null, data.credit_limit||0, data.type||'cash', data.notes||null, data.id)
    return { success: true }
  } catch (e) { return { success: false, message: e.message } }
})

ipcMain.handle('customers:delete', async (_, id) => {
  try {
    getDb().prepare('DELETE FROM customers WHERE id = ?').run(id)
    return { success: true }
  } catch (e) { return { success: false, message: e.message } }
})

ipcMain.handle('customers:import', async (_, rows) => {
  const db = getDb()
  const ins = db.prepare(`
    INSERT INTO customers (name, phone, credit_limit, balance, type, notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `)
  const insertMany = db.transaction((rows) => {
    let count = 0
    for (const r of rows) {
      if (!r.name) continue
      ins.run(r.name, r.phone||null, parseFloat(r.credit_limit)||0, parseFloat(r.balance)||0, r.type||'cash', r.notes||null)
      count++
    }
    return count
  })
  try {
    const count = insertMany(rows)
    return { success: true, count }
  } catch (e) { return { success: false, message: e.message } }
})
