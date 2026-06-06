const { ipcMain } = require('electron')
const { getDb } = require('../db')
const bcrypt = require('bcryptjs')

ipcMain.handle('users:getAll', async () => {
  return getDb().prepare('SELECT id, username, full_name, role, permissions, is_active, created_at, security_question FROM users WHERE is_active = 1 ORDER BY id').all()
})

ipcMain.handle('users:create', async (_, data) => {
  try {
    const hash = bcrypt.hashSync(data.password, 10)
    const perms = JSON.stringify(data.permissions || ['pos'])
    const r = getDb().prepare(`
      INSERT INTO users (username, password_hash, full_name, role, permissions)
      VALUES (?, ?, ?, ?, ?)
    `).run(data.username, hash, data.full_name, data.role || 'cashier', perms)
    return { success: true, id: r.lastInsertRowid }
  } catch (e) {
    return { success: false, message: e.message.includes('UNIQUE') ? 'اسم المستخدم مستخدم مسبقاً' : e.message }
  }
})

ipcMain.handle('users:update', async (_, data) => {
  try {
    const perms = data.permissions ? JSON.stringify(data.permissions) : null
    
    if (data.password) {
      const hash = bcrypt.hashSync(data.password, 10)
      getDb().prepare('UPDATE users SET username=?, full_name=?, role=?, permissions=COALESCE(?, permissions), password_hash=? WHERE id=?')
        .run(data.username, data.full_name, data.role, perms, hash, data.id)
    } else {
      getDb().prepare('UPDATE users SET username=?, full_name=?, role=?, permissions=COALESCE(?, permissions) WHERE id=?')
        .run(data.username, data.full_name, data.role, perms, data.id)
    }
    return { success: true }
  } catch (e) { return { success: false, message: e.message } }
})

ipcMain.handle('users:delete', async (_, id) => {
  try {
    // منع حذف المدير الأول
    const user = getDb().prepare('SELECT role FROM users WHERE id=?').get(id)
    if (user?.role === 'admin') return { success: false, message: 'لا يمكن حذف حساب المدير' }
    const info = getDb().prepare('UPDATE users SET is_active = 0 WHERE id=?').run(id)
    if (info.changes === 0) {
      return { success: false, message: 'المستخدم غير موجود أو لم يتم الحذف' }
    }
    return { success: true }
  } catch (e) { return { success: false, message: e.message } }
})
