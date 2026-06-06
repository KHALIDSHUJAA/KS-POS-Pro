const { contextBridge, ipcRenderer } = require('electron')

// ── تعريف الـ API المتاحة للـ Renderer ──
contextBridge.exposeInMainWorld('api', {

  // ── التحكم بالنافذة ──
  window: {
    minimize: () => ipcRenderer.send('window:minimize'),
    maximize: () => ipcRenderer.send('window:maximize'),
    close:    () => ipcRenderer.send('window:close'),
  },

  // ── النظام ──
  system: {
    openExternal: (url) => ipcRenderer.send('shell:openExternal', url)
  },

  // ── المصادقة ──
  auth: {
    login:         (data) => ipcRenderer.invoke('auth:login', data),
    logout:        ()     => ipcRenderer.invoke('auth:logout'),
    changePassword:(data) => ipcRenderer.invoke('auth:changePassword', data),
    getSecurityQuestion: (username) => ipcRenderer.invoke('auth:getSecurityQuestion', username),
    recoverPassword: (data) => ipcRenderer.invoke('auth:recoverPassword', data),
  },

  // ── المنتجات ──
  products: {
    getAll:    (filters) => ipcRenderer.invoke('products:getAll', filters),
    getById:   (id)      => ipcRenderer.invoke('products:getById', id),
    create:    (data)    => ipcRenderer.invoke('products:create', data),
    update:    (data)    => ipcRenderer.invoke('products:update', data),
    delete:    (id)      => ipcRenderer.invoke('products:delete', id),
    import:    (rows)    => ipcRenderer.invoke('products:import', rows),
    export:    ()        => ipcRenderer.invoke('products:export'),
    search:    (query)   => ipcRenderer.invoke('products:search', query),
  },

  // ── الفئات ──
  categories: {
    getAll: () => ipcRenderer.invoke('categories:getAll'),
    create: (data) => ipcRenderer.invoke('categories:create', data),
    update: (data) => ipcRenderer.invoke('categories:update', data),
    delete: (id)   => ipcRenderer.invoke('categories:delete', id),
  },

  // ── العملاء ──
  customers: {
    getAll:  (filters) => ipcRenderer.invoke('customers:getAll', filters),
    getById: (id)      => ipcRenderer.invoke('customers:getById', id),
    create:  (data)    => ipcRenderer.invoke('customers:create', data),
    update:  (data)    => ipcRenderer.invoke('customers:update', data),
    delete:  (id)      => ipcRenderer.invoke('customers:delete', id),
    import:  (rows)    => ipcRenderer.invoke('customers:import', rows),
  },

  // ── الموردين ──
  suppliers: {
    getAll:  () => ipcRenderer.invoke('suppliers:getAll'),
    create:  (data) => ipcRenderer.invoke('suppliers:create', data),
    update:  (data) => ipcRenderer.invoke('suppliers:update', data),
    delete:  (id)   => ipcRenderer.invoke('suppliers:delete', id),
    addPayment: (data) => ipcRenderer.invoke('suppliers:addPayment', data),
  },

  // ── الفواتير ──
  invoices: {
    create:    (data) => ipcRenderer.invoke('invoices:create', data),
    getAll:    (f)    => ipcRenderer.invoke('invoices:getAll', f),
    getById:   (id)   => ipcRenderer.invoke('invoices:getById', id),
    suspend:   (data) => ipcRenderer.invoke('invoices:suspend', data),
    getSuspended: ()  => ipcRenderer.invoke('invoices:getSuspended'),
    return:    (data) => ipcRenderer.invoke('invoices:return', data),
  },

  // ── التقارير ──
  reports: {
    dashboard: (filters) => ipcRenderer.invoke('reports:dashboard', filters),
    sales:     (filters) => ipcRenderer.invoke('reports:sales', filters),
    inventory: ()        => ipcRenderer.invoke('reports:inventory'),
    getEndOfDay: (date)  => ipcRenderer.invoke('reports:getEndOfDay', date),
  },

  // ── الإعدادات ──
  settings: {
    get:    ()     => ipcRenderer.invoke('settings:get'),
    update: (data) => ipcRenderer.invoke('settings:update', data),
    reset:  (code) => ipcRenderer.invoke('settings:reset', code),
  },

  // ── النسخ الاحتياطي ──
  backup: {
    create:  ()      => ipcRenderer.invoke('backup:create'),
    restore: (path)  => ipcRenderer.invoke('backup:restore', path),
  },

  // ── المستخدمين ──
  users: {
    getAll:  ()     => ipcRenderer.invoke('users:getAll'),
    create:  (data) => ipcRenderer.invoke('users:create', data),
    update:  (data) => ipcRenderer.invoke('users:update', data),
    delete:  (id)   => ipcRenderer.invoke('users:delete', id),
  },
})
