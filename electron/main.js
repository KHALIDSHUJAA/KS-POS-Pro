const { app, BrowserWindow, ipcMain, shell, globalShortcut } = require('electron')
const path = require('path')
const { initDatabase, getDb } = require('./database/db')
const { createSplash, closeSplash } = require('./splash')

// ── Single Instance Lock ──
const gotTheLock = app.requestSingleInstanceLock()
if (!gotTheLock) {
  app.quit()
  process.exit(0)
}

// ── إخفاء تحذيرات GPU في Windows ──
app.commandLine.appendSwitch('disable-gpu-sandbox')
app.commandLine.appendSwitch('no-sandbox')

let mainWindow

function createWindow(isFullScreen = false) {
  const iconPath = app.isPackaged
    ? path.join(__dirname, '../dist/icon.png')
    : path.join(__dirname, '../public/icon.png')

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#0f1117',
    icon: iconPath,
    // لا تستخدم fullscreen في المُنشئ — يسبب شاشة بيضاء
    // نطبّقه بعد العرض عبر setFullScreen
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false,
    },
  })

  // تحميل الواجهة
  const isDev = !app.isPackaged

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    // في الحزمة: dist/ ملفات محزومة داخل ASAR
    // electron-builder يضع dist/** في جذر الـ ASAR
    // لذلك المسار الصحيح هو: app_root/dist/index.html
    const indexPath = path.join(app.getAppPath(), 'dist', 'index.html')
    console.log('[MAIN] Loading from:', indexPath)
    mainWindow.loadFile(indexPath)
  }

  // عرض النافذة فقط بعد جهوزية المحتوى الكامل
  mainWindow.once('ready-to-show', () => {
    // أغلق الـ Splash أولاً
    closeSplash()

    if (isFullScreen) {
      mainWindow.setFullScreen(true)
    } else {
      mainWindow.maximize()
    }

    mainWindow.show()

    // اختصارات لوحة المفاتيح
    globalShortcut.register('F11', () => {
      mainWindow.setFullScreen(!mainWindow.isFullScreen())
    })
  })

  // تسجيل رسائل الـ renderer للطرفية للتشخيص
  mainWindow.webContents.on('console-message', (_, level, message, line, sourceId) => {
    console.log(`[RENDERER] ${message} (${sourceId}:${line})`)
  })

  // تسجيل أخطاء تحميل الصفحة
  mainWindow.webContents.on('did-fail-load', (_, errorCode, errorDesc, url) => {
    console.error(`[LOAD ERROR] ${errorCode} ${errorDesc} @ ${url}`)
  })
}

app.whenReady().then(async () => {
  // عرض Splash فوراً
  createSplash()

  // تهيئة قاعدة البيانات
  initDatabase()

  // تسجيل جميع الـ IPC Handlers
  require('./database/handlers/auth')
  require('./database/handlers/products')
  require('./database/handlers/customers')
  require('./database/handlers/suppliers')
  require('./database/handlers/invoices')
  require('./database/handlers/reports')
  require('./database/handlers/settings')
  require('./database/handlers/backup')
  require('./database/handlers/users')

  // قراءة الإعدادات من قاعدة البيانات
  const db = getDb()
  const fsSetting = db.prepare("SELECT value FROM settings WHERE key='is_fullscreen'").get()
  const isFullScreen = fsSetting && fsSetting.value === '1'

  const asSetting = db.prepare("SELECT value FROM settings WHERE key='autostart'").get()
  const isAutoStart = asSetting && asSetting.value === '1'

  // تطبيق Auto-start
  app.setLoginItemSettings({
    openAtLogin: isAutoStart,
    openAsHidden: false,
    name: 'KS POS Pro',
    path: process.execPath
  })

  // إنشاء النافذة الرئيسية بعد 2 ثانية (مدة Splash)
  setTimeout(() => {
    createWindow(isFullScreen)
  }, 2000)
})

// التعامل مع النسخ المتكررة
app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.focus()
  }
})

// ── التحكم بالنافذة ──
ipcMain.on('window:minimize', () => mainWindow && mainWindow.minimize())
ipcMain.on('window:maximize', () => {
  if (!mainWindow) return
  mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize()
})
ipcMain.on('window:close', () => mainWindow && mainWindow.close())
ipcMain.on('shell:openExternal', (_, url) => shell.openExternal(url))

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
