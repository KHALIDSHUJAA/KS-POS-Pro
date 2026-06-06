const { BrowserWindow } = require('electron')
const path = require('path')

let splashWindow

function createSplash() {
  splashWindow = new BrowserWindow({
    width: 600,
    height: 400,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  })

  splashWindow.loadFile(path.join(__dirname, 'splash.html'))

  return splashWindow
}

function closeSplash() {
  if (splashWindow && !splashWindow.isDestroyed()) {
    splashWindow.close()
    splashWindow = null
  }
}

module.exports = { createSplash, closeSplash }
