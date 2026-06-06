const { ipcMain } = require('electron')
const { getDb } = require('../db')

// ════════════════════════════════════
//  الإعدادات
// ════════════════════════════════════
ipcMain.handle('settings:get', async () => {
  const rows = getDb().prepare('SELECT key, value FROM settings').all()
  return Object.fromEntries(rows.map(r => [r.key, r.value]))
})

ipcMain.handle('settings:update', async (_, data) => {
  const db = getDb()
  const upd = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)')
  const tx  = db.transaction(() => {
    Object.entries(data).forEach(([k, v]) => upd.run(k, v))
  })
  tx()

  if (data.hasOwnProperty('autostart')) {
    const { app } = require('electron')
    app.setLoginItemSettings({
      openAtLogin: data.autostart === '1',
      openAsHidden: false,
      name: 'KS POS Pro',
      path: process.execPath
    })
  }

  if (data.hasOwnProperty('is_fullscreen')) {
    const { BrowserWindow } = require('electron')
    const wins = BrowserWindow.getAllWindows()
    if (wins.length > 0 && wins[0]) {
      wins[0].setFullScreen(data.is_fullscreen === '1')
    }
  }

  return { success: true }
})

ipcMain.handle('settings:reset', async (_, code) => {
  if (code !== 'RESET') return { success: false, message: 'كود خاطئ' }
  const db = getDb()
  db.exec(`
    DELETE FROM invoice_items;
    DELETE FROM invoices;
    DELETE FROM payments;
    DELETE FROM expenses;
    DELETE FROM activity_logs;
    UPDATE products SET stock = 0;
    UPDATE customers SET balance = 0;
  `)
  return { success: true }
})
