const { ipcMain } = require('electron')
const { getDb } = require('../db')

ipcMain.handle('reports:getEndOfDay', async (_, dateLikeStr) => {
  try {
    const db = getDb()
    
    // استخدام التاريخ الممرر أو تاريخ اليوم الحالي
    // يمكننا استخدام date('now', 'localtime') في SQLite إذا لم يتم تمرير المتغير
    const dateParam = dateLikeStr ? `date('${dateLikeStr}')` : `date('now', 'localtime')`

    // -- 1. المبيعات (Sale) --
    // إجمالي المبيعات
    const salesData = db.prepare(`
      SELECT 
        COUNT(id) as invoiceCount,
        SUM(total) as totalSales,
        SUM(remaining) as totalDebt,
        SUM(paid) as paidSales
      FROM invoices 
      WHERE type = 'sale' AND date(created_at) = ${dateParam}
    `).get()

    // الأصناف المباعة (Items Sold) من الفواتير المكتملة
    const itemsData = db.prepare(`
      SELECT SUM(i.quantity) as itemsSold 
      FROM invoice_items i
      JOIN invoices inv ON inv.id = i.invoice_id
      WHERE inv.type = 'sale' AND date(inv.created_at) = ${dateParam}
    `).get()

    // -- 2. الدفع من الفواتير مباشرة (sale) --
    const salesCash = db.prepare(`SELECT SUM(paid) as val FROM invoices WHERE type = 'sale' AND payment_method = 'cash' AND date(created_at) = ${dateParam}`).get().val || 0
    const salesCard = db.prepare(`SELECT SUM(paid) as val FROM invoices WHERE type = 'sale' AND payment_method = 'card' AND date(created_at) = ${dateParam}`).get().val || 0

    // -- 3. دفعات إضافية (Payments Table) للمبيعات الآجلة --
    const pastDebtsCash = db.prepare(`SELECT SUM(amount) as val FROM payments WHERE customer_id IS NOT NULL AND method = 'cash' AND date(created_at) = ${dateParam}`).get().val || 0
    const pastDebtsCard = db.prepare(`SELECT SUM(amount) as val FROM payments WHERE customer_id IS NOT NULL AND method = 'card' AND date(created_at) = ${dateParam}`).get().val || 0

    // إجمالي النقد والبطاقة اليوم
    const totalCash = salesCash + pastDebtsCash
    const totalCard = salesCard + pastDebtsCard

    // إجمالي دفعات العملاء اليوم (لتسديد الذمم السابقة)
    const customerDebtsCollected = pastDebtsCash + pastDebtsCard

    // -- 4. المرتجعات (Returns) --
    const returnsData = db.prepare(`
      SELECT SUM(total) as val FROM invoices WHERE type = 'return' AND date(created_at) = ${dateParam}
    `).get()
    const totalReturns = returnsData.val || 0

    // -- 5. المصروفات (Expenses) --
    let totalExpenses = 0
    try {
      const exp = db.prepare(`SELECT SUM(amount) as val FROM expenses WHERE date(created_at) = ${dateParam}`).get()
      totalExpenses = exp ? exp.val || 0 : 0
    } catch(e) {
      // جدول المصروفات قد لا يكون مستخدم أو مسجل فيه
    }

    // -- 6. مدفوعات الموردين (Supplier Payments) --
    const supplierPayments = db.prepare(`SELECT SUM(amount) as val FROM payments WHERE supplier_id IS NOT NULL AND method = 'cash' AND date(created_at) = ${dateParam}`).get().val || 0

    // -- الحسابات النهائية --
    const totalSales = salesData.totalSales || 0
    const invoiceCount = salesData.invoiceCount || 0
    const itemsSold = itemsData.itemsSold || 0
    const todaysDebt = salesData.totalDebt || 0

    const netRevenue = totalSales - totalReturns
    
    // تقدير تكلفة المبيعات لليوم للربح (التكلفة * الكمية)
    const costData = db.prepare(`
      SELECT SUM(i.cost * i.quantity) as totalCost 
      FROM invoice_items i
      JOIN invoices inv ON inv.id = i.invoice_id
      WHERE inv.type = 'sale' AND date(inv.created_at) = ${dateParam}
    `).get()
    const totalCostOfSales = costData.totalCost || 0

    const netProfit = netRevenue - totalCostOfSales
    const finalProfit = netProfit - totalExpenses  // لن نخصم مدفوعات الموردين من الربح التشغيلي، الموردين تسدد من النقد ولكن ليست مصروف إهلاك ربح مباشر (اختلاف محاسبي، سنعرضها فقط)

    const collectedActually = totalCash + totalCard
    
    // معادلة درج النقدية:
    const registerCash = totalCash - totalReturns - totalExpenses - supplierPayments

    // تفاصيل مبيعات اليوم
    const salesDetails = db.prepare(`
      SELECT 
        inv.id as invoice_id,
        inv.total,
        inv.paid,
        inv.remaining,
        time(inv.created_at, 'localtime') as sale_time,
        COALESCE(c.name, 'عميل عام') as customer_name
      FROM invoices inv
      LEFT JOIN customers c ON inv.customer_id = c.id
      WHERE inv.type = 'sale' AND date(inv.created_at) = ${dateParam}
      ORDER BY inv.created_at DESC
    `).all()

    return {
      success: true,
      data: {
        date: dateParam,
        totalSales,
        invoiceCount,
        itemsSold,
        cash: totalCash,
        card: totalCard,
        debt: todaysDebt,
        returns: totalReturns,
        netRevenue,
        expenses: totalExpenses,
        supplierPayments,
        netProfit,
        finalProfit,
        collectedActually,
        customerDebtsCollected,
        registerCash,
        salesDetails
      }
    }

  } catch (err) {
    return { success: false, message: err.message }
  }
})

ipcMain.handle('reports:dashboard', async (_, filters = {}) => {
  const db = getDb()
  const from = filters.from || new Date().toISOString().split('T')[0]
  const to   = filters.to   || new Date().toISOString().split('T')[0]

  const sales = db.prepare(`
    SELECT COUNT(*) as count, COALESCE(SUM(total),0) as total,
           COALESCE(SUM(paid),0) as paid, COALESCE(SUM(discount),0) as discount
    FROM invoices WHERE type='sale' AND status='completed'
    AND date(created_at) BETWEEN ? AND ?
  `).get(from, to)

  const returns = db.prepare(`
    SELECT COUNT(*) as count, COALESCE(SUM(total),0) as total
    FROM invoices WHERE type='return' AND date(created_at) BETWEEN ? AND ?
  `).get(from, to)

  const profit = db.prepare(`
    SELECT COALESCE(SUM((ii.price - ii.cost) * ii.quantity),0) as profit
    FROM invoice_items ii
    JOIN invoices i ON ii.invoice_id = i.id
    WHERE i.type='sale' AND i.status='completed'
    AND date(i.created_at) BETWEEN ? AND ?
  `).get(from, to)

  const byPayment = db.prepare(`
    SELECT payment_method, COUNT(*) as count, SUM(total) as total
    FROM invoices WHERE type='sale' AND status='completed'
    AND date(created_at) BETWEEN ? AND ?
    GROUP BY payment_method
  `).all(from, to)

  return { sales, returns, profit: profit.profit, byPayment }
})

ipcMain.handle('reports:inventory', async () => {
  return getDb().prepare(`
    SELECT p.*, c.name as category_name,
           (p.stock * p.cost) as stock_value
    FROM products p LEFT JOIN categories c ON p.category_id=c.id
    WHERE p.is_active=1 ORDER BY p.name
  `).all()
})
