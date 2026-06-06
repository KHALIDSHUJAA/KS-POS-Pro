const config = {
  appId: "com.khalid.kspospro",
  productName: "KS POS Pro",
  directories: {
    output: "release",
    buildResources: "assets"
  },
  files: [
    "dist/**/*",
    "electron/**/*",
    "node_modules/**/*",
    "package.json"
  ],
  win: {
    target: [{ target: "nsis", arch: ["x64"] }],
    icon: "assets/icon.ico",
    requestedExecutionLevel: "requireAdministrator"
  },
  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
    installerLanguages: ["ar"],
    language: "1025",
    createDesktopShortcut: true,
    createStartMenuShortcut: true,
    shortcutName: "KS POS Pro",
    include: "assets/installer.nsh"
  },
  extraResources: [
    { from: "electron/database", to: "database" }
  ]
}

module.exports = config
