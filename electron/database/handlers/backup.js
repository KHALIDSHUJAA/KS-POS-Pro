const { ipcMain } = require('electron')

// ════════════════════════════════════
//  النسخ الاحتياطي
// ════════════════════════════════════
ipcMain.handle('backup:create', async () => {
  const { app, dialog } = require('electron')
  const path = require('path')
  const fs   = require('fs')

  const dest = dialog.showSaveDialogSync({
    title: 'حفظ نسخة احتياطية',
    defaultPath: `KS_POS_Backup_${new Date().toISOString().split('T')[0]}.db`,
    filters: [{ name: 'Database', extensions: ['db'] }]
  })
  if (!dest) return { success: false, message: 'تم الإلغاء' }

  const src = path.join(app.isPackaged ? app.getPath('userData') : '.', 'ks_pos_pro.db')
  fs.copyFileSync(src, dest)
  return { success: true }
})

ipcMain.handle('backup:restore', async () => {
  const { app, dialog } = require('electron')
  const path = require('path')
  const fs   = require('fs')

  const files = dialog.showOpenDialogSync({
    title: 'استعادة نسخة احتياطية',
    filters: [{ name: 'Database', extensions: ['db'] }]
  })
  if (!files || !files[0]) return { success: false, message: 'تم الإلغاء' }

  const dest = path.join(app.isPackaged ? app.getPath('userData') : '.', 'ks_pos_pro.db')
  fs.copyFileSync(files[0], dest)
  return { success: true, message: 'تمت الاستعادة. أعد تشغيل التطبيق.' }
})
