import { useState, useEffect, useCallback } from 'react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'

const api = window.api

const Icon = {
  chart:    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><line x1="18" y1="20" x2="18" y2="10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><line x1="12" y1="20" x2="12" y2="4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><line x1="6" y1="20" x2="6" y2="14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  trend:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><polyline points="17 6 23 6 23 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  calendar: <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/><line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/></svg>,
  refresh:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><polyline points="23 4 23 10 17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  inv:      <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" strokeWidth="2"/><polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="2"/></svg>,
  warn:     <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="2"/><line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" strokeWidth="2"/><line x1="12" y1="17" x2="12.01" y2="17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>,
}

const CHART_COLORS = ['#10b981','#22d3ee','#10b981','#f59e0b','#ef4444','#8b5cf6']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'rgba(13,17,23,0.95)',
      border: '1px solid rgba(99,102,241,0.3)',
      borderRadius: 10, padding: '10px 14px',
      boxShadow: '0 4px 20px rgba(99,102,241,0.2)',
    }}>
      <div style={{ color: 'var(--text-2)', fontSize: 11, marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, fontWeight: 700, fontSize: 13 }}>
          {p.name}: {typeof p.value === 'number' ? p.value.toLocaleString('en-US') : p.value}
        </div>
      ))}
    </div>
  )
}

export default function Reports() {
  const today = new Date().toISOString().split('T')[0]
  const [from, setFrom]     = useState(today)
  const [to, setTo]         = useState(today)
  const [data, setData]     = useState(null)
  const [inv, setInv]       = useState([])
  const [inventory, setInventory] = useState([])
  const [loading, setLoading]     = useState(true)
  const [tab, setTab]       = useState('dashboard') // dashboard | invoices | inventory | endOfDay
  const [settings, setSettings] = useState({})
  const [endOfDayData, setEndOfDayData] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      api.settings?.get?.().then(setSettings).catch(() => {})
      if (tab === 'dashboard') {
        const [dash, invoices] = await Promise.all([
          api.reports.dashboard({ from, to }),
          api.invoices.getAll({ from, to }),
        ])
        setData(dash)
        setInv(invoices.filter(i => i.status === 'completed').slice(0, 50))
      } else if (tab === 'invoices') {
        const invoices = await api.invoices.getAll({ from, to })
        setInv(invoices)
      } else if (tab === 'inventory') {
        const stocks = await api.reports.inventory()
        setInventory(stocks)
      } else if (tab === 'endOfDay') {
        const result = await api.reports.getEndOfDay(from)
        if (result?.success) setEndOfDayData(result.data)
      }
    } finally { setLoading(false) }
  }, [from, to, tab])

  useEffect(() => { load() }, [load])

  const fmt    = n => (n || 0).toLocaleString('en-US')
  const payMap = { cash: 'نقدي', card: 'بطاقة', credit: 'آجل', transfer: 'تحويل' }
  const payClr = { cash: '#10b981', card: '#10b981', credit: '#ef4444', transfer: '#22d3ee' }

  // بيانات رسم بياني يومي من الفواتير
  const dailyData = (() => {
    const map = {}
    inv.forEach(i => {
      const d = (i.created_at || '').split(' ')[0] || (i.created_at || '').split('T')[0]
      if (!map[d]) map[d] = { date: d, sales: 0, count: 0, profit: 0 }
      map[d].sales += i.total || 0
      map[d].count += 1
    })
    return Object.values(map).sort((a, b) => a.date.localeCompare(b.date)).slice(-14)
  })()

  const payChartData = data?.byPayment?.map(p => ({
    name: payMap[p.payment_method] || p.payment_method,
    value: p.total || 0,
    color: payClr[p.payment_method] || '#10b981',
  })) || []

  const quickRanges = [
    { label: 'اليوم', from: today, to: today },
    { label: 'أمس', from: new Date(Date.now()-86400000).toISOString().split('T')[0], to: new Date(Date.now()-86400000).toISOString().split('T')[0] },
    { label: 'هذا الأسبوع', from: new Date(Date.now()-6*86400000).toISOString().split('T')[0], to: today },
    { label: 'هذا الشهر', from: `${today.slice(0,7)}-01`, to: today },
  ]

  const handlePrintReport = () => {
    const win = window.open('', '_blank', 'width=800,height=900')
    const html = `
      <html dir="rtl">
        <head>
          <meta charset="UTF-8">
          <style>
            body { font-family: 'Cairo', sans-serif; padding: 20px; color: #111; }
            .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #eee; padding-bottom: 20px; }
            .logo { max-width: 180px; max-height: 180px; margin-bottom: 12px; object-fit: contain; }
            .title { font-size: 24px; font-weight: bold; margin: 0; }
            .subtitle { font-size: 14px; color: #555; margin: 5px 0 0; }
            .dates { font-weight: bold; margin-top: 10px; }
            .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 30px; }
            .stat-box { border: 1px solid #ccc; padding: 15px; text-align: center; border-radius: 8px; }
            .stat-val { font-size: 20px; font-weight: bold; margin-top: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 13px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
            th { background-color: #f8f9fa; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            ${settings.store_logo ? `<img src="${settings.store_logo}" class="logo" />` : ''}
            <h1 class="title">${settings.store_name || 'KS POS Pro'}</h1>
            <p class="subtitle">تقرير مفصل</p>
            <p class="dates">الفترة: ${from} إلى ${to}</p>
          </div>
          ${tab === 'dashboard' ? `
            <div class="stats-grid">
              <div class="stat-box"><div>إجمالي المبيعات</div><div class="stat-val">${fmt(data?.sales?.total)} دينار</div></div>
              <div class="stat-box"><div>صافي الربح</div><div class="stat-val">${fmt(data?.profit)} دينار</div></div>
              <div class="stat-box"><div>المحصل</div><div class="stat-val">${fmt(data?.sales?.paid)} دينار</div></div>
              <div class="stat-box"><div>الخصومات</div><div class="stat-val">${fmt(data?.sales?.discount)} دينار</div></div>
            </div>
            <h3>طرق الدفع</h3>
            <table>
              <tr><th>طريقة الدفع</th><th>المبلغ</th></tr>
              ${payChartData.map(p => `<tr><td>${p.name}</td><td>${fmt(p.value)} دينار</td></tr>`).join('')}
            </table>
          ` : tab === 'endOfDay' ? `
            <h3>تقرير نهاية اليوم المتكامل</h3>
            <div class="stats-grid">
              <div class="stat-box"><div>المبيعات</div><div class="stat-val">${fmt(endOfDayData?.totalSales)} دينار</div></div>
              <div class="stat-box"><div>المحصل نقداً وبطاقة</div><div class="stat-val">${fmt(endOfDayData?.collectedActually)} دينار</div></div>
              <div class="stat-box"><div>صافي الربح</div><div class="stat-val">${fmt(endOfDayData?.netProfit)} دينار</div></div>
              <div class="stat-box"><div>النقد في الدرج</div><div class="stat-val">${fmt(endOfDayData?.registerCash)} دينار</div></div>
            </div>
            <table>
              <tr><th>البيان</th><th>المبلغ (دينار)</th></tr>
              <tr><td>إجمالي الإيرادات النقدية</td><td>${fmt(endOfDayData?.cash)}</td></tr>
              <tr><td>المرتجعات</td><td>${fmt(endOfDayData?.returns)}</td></tr>
              <tr><td>المصروفات اليومية</td><td>${fmt(endOfDayData?.expenses)}</td></tr>
              <tr><td>مدفوعات الموردين (نقداً)</td><td>${fmt(endOfDayData?.supplierPayments)}</td></tr>
              <tr style="font-weight: bold; background: #eee;"><td>درج النقدية المتوقع</td><td>${fmt(endOfDayData?.registerCash)}</td></tr>
            </table>
          ` : tab === 'invoices' ? `
            <h3>قائمة الفواتير</h3>
            <table>
              <tr><th>#</th><th>رقم الفاتورة</th><th>العميل</th><th>المجموع</th><th>المدفوع</th><th>التاريخ</th></tr>
              ${inv.map((row, i) => `
                <tr>
                  <td>${i+1}</td>
                  <td>${row.invoice_number}</td>
                  <td>${row.customer_name || 'نقدي'}</td>
                  <td>${fmt(row.total)}</td>
                  <td>${fmt(row.paid)}</td>
                  <td>${(row.created_at || '').slice(0, 16).replace('T', ' ')}</td>
                </tr>
              `).join('')}
            </table>
          ` : `
            <div class="stats-grid">
              <div class="stat-box"><div>إجمالي المنتجات</div><div class="stat-val">${inventory.length}</div></div>
              <div class="stat-box"><div>قيمة المخزون</div><div class="stat-val">${fmt(inventory.reduce((s, p) => s + (p.stock_value || 0), 0))} دينار</div></div>
            </div>
            <table>
              <tr><th>المنتج</th><th>الفئة</th><th>سعر البيع</th><th>التكلفة</th><th>المخزون</th><th>قيمة المخزون</th></tr>
              ${inventory.map(p => `
                <tr>
                  <td>${p.name}</td>
                  <td>${p.category_name || '-'}</td>
                  <td>${fmt(p.price)}</td>
                  <td>${fmt(p.cost)}</td>
                  <td>${p.stock}</td>
                  <td>${fmt(p.stock_value)}</td>
                </tr>
              `).join('')}
            </table>
          `}
          
          <div style="margin-top: 40px; padding-top: 15px; border-top: 1px solid #eee; font-size: 12px; color: #666; text-align: center;">
            <p style="margin: 3px 0;">نظام KS POS Pro — تطوير وبرمجة: <strong>KHALID SHUJAA</strong></p>
            <p style="margin: 3px 0;">للدعم الفني والتواصل: +90 552 543 2976 (WhatsApp) | khalidsalobaidy@gmail.com</p>
          </div>
        </body>
      </html>
    `
    win.document.write(html)
    win.document.close()
    setTimeout(() => { win.print() }, 500)
  }

  return (
    <div className="flex flex-col h-full" style={{ background: 'transparent' }}>

      {/* ─── Header ─── */}
      <div className="flex-shrink-0 px-6 pt-5 pb-3">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="section-title flex items-center gap-2">
              <span style={{ color: '#34d399' }}>{Icon.chart}</span> التقارير والإحصاءات
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {/* Quick ranges */}
            {quickRanges.map(r => (
              <button key={r.label}
                onClick={() => { setFrom(r.from); setTo(r.to) }}
                className="btn-neon py-2 px-3 text-xs"
                style={from === r.from && to === r.to
                  ? { background: 'rgba(99,102,241,0.2)', borderColor: 'rgba(99,102,241,0.5)', color: '#a5b4fc' }
                  : {}}>
                {r.label}
              </button>
            ))}
            <div className="flex items-center gap-1 px-3 py-2 rounded-xl" style={{ background: 'rgba(13,17,23,0.8)', border: '1px solid rgba(99,102,241,0.15)' }}>
              {Icon.calendar}
              <input type="date" value={from} onChange={e => setFrom(e.target.value)}
                className="bg-transparent text-xs outline-none" style={{ color: 'var(--text-3)', width: 110, direction: 'ltr' }} />
              <span style={{ color: 'var(--text-2)' }}>—</span>
              <input type="date" value={to} onChange={e => setTo(e.target.value)}
                className="bg-transparent text-xs outline-none" style={{ color: 'var(--text-3)', width: 110, direction: 'ltr' }} />
            </div>
            <button onClick={handlePrintReport} className="btn-neon py-2 px-3" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', borderColor: 'rgba(16,185,129,0.3)' }}>
              🖨️ طباعة التقرير
            </button>
            <button onClick={load} className="btn-neon py-2 px-3">{Icon.refresh}</button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex rounded-xl p-1" style={{ background: 'rgba(13,17,23,0.8)', border: '1px solid rgba(99,102,241,0.15)', width: 'fit-content' }}>
          {[['dashboard','📊 لوحة التحكم'], ['invoices','📄 الفواتير'], ['inventory','📦 المخزون'], ['endOfDay','🌇 نهاية اليوم']].map(([v, l]) => (
            <button key={v} onClick={() => setTab(v)}
              className="px-5 py-2 rounded-lg text-sm font-bold transition-all"
              style={tab === v
                ? { background: 'linear-gradient(135deg,rgba(99,102,241,0.3),rgba(129,140,248,0.2))', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.35)' }
                : { color: 'var(--text-2)', border: '1px solid transparent' }}>
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="neon-divider" />

      {/* ─── Content ─── */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {loading ? (
          <div className="grid grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-28 rounded-xl" />)}
          </div>
        ) : tab === 'dashboard' && data ? (
          <>
            {/* Stat Cards */}
            <div className="grid grid-cols-4 gap-3 mb-5">
              {[
                { label: 'إجمالي المبيعات', val: `${fmt(data.sales?.total)} دينار`, sub: `${data.sales?.count} فاتورة`, color: 'emerald', icon: '💰' },
                { label: 'صافي الربح',      val: `${fmt(data.profit)} دينار`, sub: 'ربح صافي', color: 'green', icon: '📈' },
                { label: 'المبلغ المحصّل',  val: `${fmt(data.sales?.paid)} دينار`, sub: 'نقدي + بطاقة', color: 'cyan', icon: '💳' },
                { label: 'الخصومات',        val: `${fmt(data.sales?.discount)} دينار`, sub: 'إجمالي الخصومات', color: 'amber', icon: '🏷️' },
              ].map((s, i) => (
                <div key={i} className={`stat-card ${s.color} animate-fadeIn`} style={{ animationDelay: `${i * 0.07}s` }}>
                  <div className="flex items-center justify-between">
                    <span style={{ fontSize: 22 }}>{s.icon}</span>
                    <span className={`badge badge-${s.color === 'emerald' ? 'emerald' : s.color === 'green' ? 'green' : s.color === 'cyan' ? 'cyan' : 'amber'}`} style={{ fontSize: 10 }}>
                      {s.color}
                    </span>
                  </div>
                  <div className="text-xl font-black mt-2 animate-count" style={{ color: 'var(--text-1)' }}>{s.val}</div>
                  <div className="text-xs mt-1" style={{ color: 'var(--text-2)' }}>{s.label}</div>
                  <div className="text-xs" style={{ color: 'var(--text-2)' }}>{s.sub}</div>
                </div>
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-3 gap-4 mb-4">
              {/* Area Chart */}
              <div className="col-span-2 glass-card p-4">
                <div className="font-bold text-sm mb-3" style={{ color: 'var(--text-3)' }}>حركة المبيعات اليومية</div>
                {dailyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={180}>
                    <AreaChart data={dailyData}>
                      <defs>
                        <linearGradient id="gSales" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,102,241,0.08)" />
                      <XAxis dataKey="date" tick={{ fill: 'var(--text-2)', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: 'var(--text-2)', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="sales" name="المبيعات" stroke="#10b981" strokeWidth={2}
                        fill="url(#gSales)" dot={{ fill: '#10b981', r: 3 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-44" style={{ color: 'var(--text-2)' }}>
                    لا توجد بيانات للفترة المحددة
                  </div>
                )}
              </div>

              {/* Pie Chart */}
              <div className="glass-card p-4">
                <div className="font-bold text-sm mb-3" style={{ color: 'var(--text-3)' }}>طرق الدفع</div>
                {payChartData.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={150}>
                      <PieChart>
                        <Pie data={payChartData} cx="50%" cy="50%" innerRadius={40} outerRadius={65}
                          dataKey="value" nameKey="name" paddingAngle={3}>
                          {payChartData.map((e, i) => <Cell key={i} fill={e.color} />)}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-1.5 mt-2">
                      {payChartData.map((p, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
                            <span className="text-xs" style={{ color: 'var(--text-3)' }}>{p.name}</span>
                          </div>
                          <span className="text-xs font-bold" style={{ color: 'var(--text-1)' }}>{fmt(p.value)} دينار</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-44" style={{ color: 'var(--text-2)' }}>لا بيانات</div>
                )}
              </div>
            </div>

            {/* Recent Invoices */}
            <div className="glass-card overflow-hidden">
              <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'rgba(99,102,241,0.15)' }}>
                <span className="font-bold text-sm" style={{ color: 'var(--text-3)' }}>{Icon.inv} آخر الفواتير</span>
                <span className="badge badge-emerald">{inv.length} فاتورة</span>
              </div>
              <table className="table-neon">
                <thead>
                  <tr>
                    <th>رقم الفاتورة</th>
                    <th>العميل</th>
                    <th>الكاشير</th>
                    <th>طريقة الدفع</th>
                    <th>المجموع</th>
                    <th>التاريخ</th>
                  </tr>
                </thead>
                <tbody>
                  {inv.slice(0, 10).map((inv, i) => (
                    <tr key={inv.id} className="animate-fadeIn" style={{ animationDelay: `${i * 0.03}s` }}>
                      <td><span className="font-mono text-xs badge badge-emerald">{inv.invoice_number}</span></td>
                      <td><span style={{ color: 'var(--text-1)' }}>{inv.customer_name || 'عميل نقدي'}</span></td>
                      <td><span style={{ color: 'var(--text-3)' }}>{inv.cashier_name || '—'}</span></td>
                      <td>
                        <span className="badge" style={{ background: `${payClr[inv.payment_method]}15`, color: payClr[inv.payment_method], border: `1px solid ${payClr[inv.payment_method]}35` }}>
                          {payMap[inv.payment_method] || inv.payment_method}
                        </span>
                      </td>
                      <td><span className="font-black" style={{ color: '#34d399' }}>{fmt(inv.total)} دينار</span></td>
                      <td><span className="text-xs" style={{ color: 'var(--text-2)' }}>{(inv.created_at || '').replace('T', ' ').slice(0, 16)}</span></td>
                    </tr>
                  ))}
                  {inv.length === 0 && (
                    <tr><td colSpan={6} className="text-center py-10" style={{ color: 'var(--text-2)' }}>لا توجد فواتير في هذه الفترة</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : tab === 'invoices' ? (
          // ─ الفواتير ─
          <div className="glass-card overflow-hidden">
            <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'rgba(99,102,241,0.15)' }}>
              <span className="font-bold text-sm" style={{ color: 'var(--text-3)' }}>قائمة الفواتير</span>
              <span className="badge badge-emerald">{inv.length} فاتورة</span>
            </div>
            <table className="table-neon">
              <thead>
                <tr>
                  <th>#</th>
                  <th>رقم الفاتورة</th>
                  <th>العميل</th>
                  <th>النوع</th>
                  <th>طريقة الدفع</th>
                  <th>المجموع</th>
                  <th>المدفوع</th>
                  <th>المتبقي</th>
                  <th>التاريخ</th>
                </tr>
              </thead>
              <tbody>
                {inv.map((row, i) => (
                  <tr key={row.id}>
                    <td style={{ color: 'var(--text-2)' }}>{i+1}</td>
                    <td><span className="font-mono text-xs badge badge-emerald">{row.invoice_number}</span></td>
                    <td style={{ color: 'var(--text-1)' }}>{row.customer_name || 'عميل نقدي'}</td>
                    <td>
                      <span className={`badge ${row.type === 'return' ? 'badge-red' : 'badge-green'}`}>
                        {row.type === 'sale' ? 'مبيعة' : 'مرتجع'}
                      </span>
                    </td>
                    <td>
                      <span className="badge" style={{ background: `${payClr[row.payment_method] || '#10b981'}15`, color: payClr[row.payment_method] || '#10b981', border: `1px solid ${payClr[row.payment_method] || '#10b981'}35` }}>
                        {payMap[row.payment_method] || row.payment_method}
                      </span>
                    </td>
                    <td className="font-black" style={{ color: '#34d399' }}>{fmt(row.total)} دينار</td>
                    <td style={{ color: '#34d399' }}>{fmt(row.paid)} دينار</td>
                    <td style={{ color: row.remaining > 0 ? '#f87171' : 'var(--text-2)' }}>{fmt(row.remaining)} دينار</td>
                    <td className="text-xs" style={{ color: 'var(--text-2)' }}>{(row.created_at || '').slice(0, 16).replace('T', ' ')}</td>
                  </tr>
                ))}
                {inv.length === 0 && (
                  <tr><td colSpan={9} className="text-center py-10" style={{ color: 'var(--text-2)' }}>لا توجد فواتير</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ) : tab === 'inventory' ? (
          // ─ المخزون ─
          <>
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[
                { label: 'إجمالي المنتجات', val: inventory.length, color: 'emerald' },
                { label: 'قيمة المخزون (تكلفة)', val: `${fmt(inventory.reduce((s, p) => s + (p.stock_value || 0), 0))} دينار`, color: 'cyan' },
                { label: 'منتجات منخفضة', val: inventory.filter(p => p.stock <= p.min_stock).length, color: 'red' },
              ].map((s, i) => (
                <div key={i} className={`stat-card ${s.color}`}>
                  <div className="text-xl font-black" style={{ color: 'var(--text-1)' }}>{s.val}</div>
                  <div className="text-sm mt-1" style={{ color: 'var(--text-2)' }}>{s.label}</div>
                </div>
              ))}
            </div>
            <div className="glass-card overflow-hidden">
              <table className="table-neon">
                <thead>
                  <tr>
                    <th>المنتج</th>
                    <th>الفئة</th>
                    <th>سعر البيع</th>
                    <th>التكلفة</th>
                    <th>المخزون</th>
                    <th>الحد الأدنى</th>
                    <th>قيمة المخزون</th>
                    <th>الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map((p, i) => {
                    const isLow = p.stock <= p.min_stock
                    return (
                      <tr key={p.id} className="animate-fadeIn" style={{ animationDelay: `${i * 0.02}s` }}>
                        <td style={{ color: 'var(--text-1)', fontWeight: 600 }}>{p.name}</td>
                        <td>
                          {p.category_name
                            ? <span className="badge badge-emerald">{p.category_name}</span>
                            : <span style={{ color: 'var(--text-2)' }}>—</span>}
                        </td>
                        <td className="font-bold" style={{ color: '#34d399' }}>{fmt(p.price)} دينار</td>
                        <td style={{ color: 'var(--text-3)' }}>{fmt(p.cost)} دينار</td>
                        <td>
                          <span className={`badge ${isLow ? 'badge-red' : 'badge-green'}`}>
                            {isLow && <span style={{ marginLeft: 3 }}>{Icon.warn}</span>} {p.stock}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-2)' }}>{p.min_stock}</td>
                        <td style={{ color: '#fcd34d', fontWeight: 700 }}>{fmt(p.stock_value)} دينار</td>
                        <td>
                          <span className={`badge ${isLow ? 'badge-red' : 'badge-green'}`}>
                            {isLow ? 'منخفض' : 'جيد'}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : tab === 'endOfDay' && endOfDayData ? (
          // ─ نهاية اليوم ─
          <>
            <div className="grid grid-cols-4 gap-3 mb-4">
              <div className="stat-card emerald">
                <div className="text-xl font-black" style={{ color: 'var(--text-1)' }}>{fmt(endOfDayData.totalSales)} دينار</div>
                <div className="text-sm mt-1" style={{ color: 'var(--text-2)' }}>المبيعات الإجمالية</div>
              </div>
              <div className="stat-card cyan">
                <div className="text-xl font-black" style={{ color: 'var(--text-1)' }}>{fmt(endOfDayData.collectedActually)} دينار</div>
                <div className="text-sm mt-1" style={{ color: 'var(--text-2)' }}>إجمالي المحصل</div>
              </div>
              <div className="stat-card amber">
                <div className="text-xl font-black" style={{ color: 'var(--text-1)' }}>{fmt(endOfDayData.netProfit)} دينار</div>
                <div className="text-sm mt-1" style={{ color: 'var(--text-2)' }}>صافي الربح</div>
              </div>
              <div className="stat-card violet">
                <div className="text-xl font-black" style={{ color: 'var(--text-1)' }}>{fmt(endOfDayData.registerCash)} دينار</div>
                <div className="text-sm mt-1" style={{ color: 'var(--text-2)' }}>النقد المتوقع في الدرج</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="glass-card overflow-hidden">
                <div className="px-4 py-3 border-b flex flex-col" style={{ borderColor: 'rgba(99,102,241,0.15)' }}>
                  <span className="font-bold text-sm" style={{ color: 'var(--text-3)' }}>ملخص حركة الصندوق للحساب النقدي فقط</span>
                </div>
                <table className="table-neon">
                  <tbody>
                    <tr><td style={{ color: 'var(--text-2)' }}>النقد المستلم (مبيعات + آجل)</td><td className="text-left font-black" style={{ color: '#34d399' }}>{fmt(endOfDayData.cash)} دينار</td></tr>
                    <tr><td style={{ color: 'var(--text-2)' }}>المرتجعات النقدية</td><td className="text-left font-black" style={{ color: '#f87171' }}>- {fmt(endOfDayData.returns)} دينار</td></tr>
                    <tr><td style={{ color: 'var(--text-2)' }}>المصروفات</td><td className="text-left font-black" style={{ color: '#f87171' }}>- {fmt(endOfDayData.expenses)} دينار</td></tr>
                    <tr><td style={{ color: 'var(--text-2)' }}>مدفوعات الموردين</td><td className="text-left font-black" style={{ color: '#f87171' }}>- {fmt(endOfDayData.supplierPayments)} دينار</td></tr>
                    <tr style={{ background: 'rgba(99,102,241,0.05)' }}>
                      <td className="font-bold">صافي النقد المتوقع في الدرج</td>
                      <td className="text-left font-black text-lg" style={{ color: '#818cf8' }}>{fmt(endOfDayData.registerCash)} دينار</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              <div className="glass-card overflow-hidden">
                <div className="px-4 py-3 border-b flex flex-col" style={{ borderColor: 'rgba(99,102,241,0.15)' }}>
                  <span className="font-bold text-sm" style={{ color: 'var(--text-3)' }}>إحصاءات إضافية</span>
                </div>
                <table className="table-neon">
                  <tbody>
                    <tr><td style={{ color: 'var(--text-2)' }}>عدد الفواتير</td><td className="text-left font-black">{endOfDayData.invoiceCount}</td></tr>
                    <tr><td style={{ color: 'var(--text-2)' }}>المنتجات المباعة</td><td className="text-left font-black">{endOfDayData.itemsSold}</td></tr>
                    <tr><td style={{ color: 'var(--text-2)' }}>المبيعات بالبطاقة (Card)</td><td className="text-left font-black" style={{ color: '#22d3ee' }}>{fmt(endOfDayData.card)} دينار</td></tr>
                    <tr><td style={{ color: 'var(--text-2)' }}>ديون مسجلة اليوم</td><td className="text-left font-black" style={{ color: '#f59e0b' }}>{fmt(endOfDayData.debt)} دينار</td></tr>
                    <tr><td style={{ color: 'var(--text-2)' }}>تحصيلات سابقة لعملاء آجلة (مضمنة بالنقد)</td><td className="text-left font-black" style={{ color: '#34d399' }}>{fmt(endOfDayData.customerDebtsCollected)} دينار</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  )
}

