const { ipcMain } = require('electron')
const { getDb } = require('../db')

function generateInvoiceNumber(db) {
  const today = new Date()
  const prefix = `INV${today.getFullYear()}${String(today.getMonth()+1).padStart(2,'0')}${String(today.getDate()).padStart(2,'0')}`
  const last = db.prepare(`
    SELECT invoice_number FROM invoices
    WHERE invoice_number LIKE ? ORDER BY id DESC LIMIT 1
  `).get(`${prefix}%`)
  const seq = last ? parseInt(last.invoice_number.slice(-4)) + 1 : 1
  return `${prefix}${String(seq).padStart(4,'0')}`
}

// ── إنشاء فاتورة ──
ipcMain.handle('invoices:create', async (_, data) => {
  const db = getDb()
  const createInvoice = db.transaction(() => {
    const invoiceNumber = generateInvoiceNumber(db)

    const result = db.prepare(`
      INSERT INTO invoices (invoice_number, customer_id, user_id, type, payment_method,
        subtotal, discount, total, paid, remaining, notes, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      invoiceNumber,
      data.customer_id || null,
      data.user_id,
      data.type || 'sale',
      data.payment_method || 'cash',
      data.subtotal,
      data.discount || 0,
      data.total,
      data.paid,
      data.remaining || 0,
      data.notes || null,
      'completed'
    )

    const invoiceId = result.lastInsertRowid

    // إدراج بنود الفاتورة وتحديث المخزون
    const insItem = db.prepare(`
      INSERT INTO invoice_items (invoice_id, product_id, product_name, price, cost, quantity, discount, total)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `)
    const updStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?')

    for (const item of data.items) {
      insItem.run(invoiceId, item.product_id, item.name, item.price, item.cost||0,
                  item.quantity, item.discount||0, item.total)
      if (data.type === 'sale') updStock.run(item.quantity, item.product_id)
    }

    // تسجيل الدفع
    const insPayment = db.prepare(`
      INSERT INTO payments (invoice_id, customer_id, amount, method, user_id)
      VALUES (?, ?, ?, ?, ?)
    `)

    if (Array.isArray(data.payments) && data.payments.length > 0) {
      for (const p of data.payments) {
        if (p.amount > 0) {
          insPayment.run(invoiceId, data.customer_id||null, p.amount, p.method, data.user_id)
        }
      }
    } else {
      insPayment.run(invoiceId, data.customer_id||null, data.paid, data.payment_method, data.user_id)
    }

    // تحديث رصيد العميل إذا آجل
    if (data.customer_id && data.payment_method === 'credit') {
      db.prepare('UPDATE customers SET balance = balance - ? WHERE id = ?')
        .run(data.total, data.customer_id)
    }

    return { invoiceId, invoiceNumber }
  })

  try {
    const res = createInvoice()
    return { success: true, ...res }
  } catch (e) {
    return { success: false, message: e.message }
  }
})

// ── تعليق فاتورة ──
ipcMain.handle('invoices:suspend', async (_, data) => {
  const db = getDb()
  try {
    const invoiceNumber = generateInvoiceNumber(db)
    const result = db.prepare(`
      INSERT INTO invoices (invoice_number, customer_id, user_id, type, payment_method,
        subtotal, discount, total, paid, remaining, notes, status)
      VALUES (?, ?, ?, 'sale', 'cash', ?, ?, ?, 0, ?, ?, 'suspended')
    `).run(invoiceNumber, data.customer_id||null, data.user_id,
           data.subtotal, data.discount||0, data.total, data.total, data.notes||'معلقة')

    const invoiceId = result.lastInsertRowid
    const insItem = db.prepare(`
      INSERT INTO invoice_items (invoice_id, product_id, product_name, price, cost, quantity, total)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    for (const item of data.items) {
      insItem.run(invoiceId, item.product_id, item.name, item.price, item.cost||0, item.quantity, item.total)
    }
    return { success: true, invoiceId, invoiceNumber }
  } catch (e) {
    return { success: false, message: e.message }
  }
})

// ── استرجاع الفواتير المعلقة ──
ipcMain.handle('invoices:getSuspended', async () => {
  const db = getDb()
  const invoices = db.prepare(`
    SELECT i.*, c.name as customer_name
    FROM invoices i LEFT JOIN customers c ON i.customer_id = c.id
    WHERE i.status = 'suspended' ORDER BY i.created_at DESC
  `).all()
  return invoices.map(inv => ({
    ...inv,
    items: db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ?').all(inv.id)
  }))
})

// ── جلب الفواتير ──
ipcMain.handle('invoices:getAll', async (_, filters = {}) => {
  let sql = `
    SELECT i.*, c.name as customer_name, u.full_name as cashier_name
    FROM invoices i
    LEFT JOIN customers c ON i.customer_id = c.id
    LEFT JOIN users u ON i.user_id = u.id
    WHERE i.status != 'suspended'
  `
  const params = []
  if (filters.from) { sql += ' AND date(i.created_at) >= ?'; params.push(filters.from) }
  if (filters.to)   { sql += ' AND date(i.created_at) <= ?'; params.push(filters.to) }
  sql += ' ORDER BY i.created_at DESC LIMIT 200'
  return getDb().prepare(sql).all(...params)
})

ipcMain.handle('invoices:getById', async (_, id) => {
  const db = getDb()
  const inv = db.prepare('SELECT * FROM invoices WHERE id = ?').get(id)
  if (!inv) return null
  inv.items = db.prepare('SELECT * FROM invoice_items WHERE invoice_id = ?').all(id)
  return inv
})
