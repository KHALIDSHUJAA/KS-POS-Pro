const { ipcMain } = require('electron')
const { getDb } = require('../db')

// ── الموردين ──
ipcMain.handle('suppliers:getAll', async () => {
  const db = getDb()
  return db.prepare('SELECT * FROM suppliers ORDER BY id DESC').all()
})

ipcMain.handle('suppliers:create', async (_, data) => {
  try {
    const db = getDb()
    const r = db.prepare(`
      INSERT INTO suppliers (name, phone, address, balance, notes)
      VALUES (?, ?, ?, ?, ?)
    `).run(data.name, data.phone || '', data.address || '', data.balance || 0, data.notes || '')
    return { success: true, id: r.lastInsertRowid }
  } catch (err) { return { success: false, message: err.message } }
})

ipcMain.handle('suppliers:update', async (_, data) => {
  try {
    const db = getDb()
    db.prepare(`
      UPDATE suppliers SET name=?, phone=?, address=?, notes=? WHERE id=?
    `).run(data.name, data.phone, data.address, data.notes, data.id)
    return { success: true }
  } catch (err) { return { success: false, message: err.message } }
})

ipcMain.handle('suppliers:delete', async (_, id) => {
  try {
    const db = getDb()
    // يمكن مسحه فقط إذا لم يكن له فواتير/حركات، أو يمكن عمل Delete Cascade أو إيقاف مؤقت.
    // للتبسيط سيتم مسحه:
    db.prepare('DELETE FROM suppliers WHERE id=?').run(id)
    return { success: true }
  } catch (err) { return { success: false, message: err.message } }
})

// دفع دفعة لمورد
ipcMain.handle('suppliers:addPayment', async (_, { supplierId, amount, method, userId, notes }) => {
  try {
    const db = getDb()
    db.transaction(() => {
      // 1. تسجيل الدفعة
      db.prepare(`
        INSERT INTO payments (supplier_id, amount, method, user_id, notes)
        VALUES (?, ?, ?, ?, ?)
      `).run(supplierId, amount, method, userId, notes || 'دفعة لمورد')

      // 2. تحديث رصيد المورد (تخفيض الرصيد المطلوب منه أو له)
      // إذا كان المورد يطلبنا مال، فالدفع له يقلل حسابه
      db.prepare(`
        UPDATE suppliers SET balance = balance - ? WHERE id = ?
      `).run(amount, supplierId)

      // 3. إضافة في سجل النشاط (اختياري)
      const user = db.prepare('SELECT full_name FROM users WHERE id=?').get(userId)
      if (user) {
        db.prepare(`
          INSERT INTO activity_logs (user_id, action, details)
          VALUES (?, 'supplier_payment', ?)
        `).run(userId, `تسديد مبلغ ${amount} للمورد ID: ${supplierId}`)
      }
    })()
    return { success: true }
  } catch (err) { return { success: false, message: err.message } }
})
