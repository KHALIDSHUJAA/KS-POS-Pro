import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'

const api = window.api

const Icon = {
  sales:   <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 7h13M9 21a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  search:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/><path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  eye:     <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/></svg>,
  close:   <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>,
  calendar:<svg width="13" height="13" viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/><line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/></svg>,
  refresh: <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><polyline points="23 4 23 10 17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  print:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><polyline points="6 9 6 2 18 2 18 9" stroke="currentColor" strokeWidth="2"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" stroke="currentColor" strokeWidth="2"/><rect x="6" y="14" width="12" height="8" stroke="currentColor" strokeWidth="2"/></svg>,
}

const payMap = { cash: 'نقدي', card: 'بطاقة', credit: 'آجل', mixed: 'متعدد', transfer: 'تحويل' }
const payClr = { cash: '#10b981', card: '#10b981', credit: '#ef4444', mixed: '#3b82f6', transfer: '#22d3ee' }

function printInvoice(inv, settings = {}) {
  const fmt = n => Number(n || 0).toLocaleString('en-US')
  const win = window.open('', '_blank', 'width=340,height=700')
  win.document.write(`
    <html dir="rtl"><head><meta charset="UTF-8">
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: Arial, sans-serif; font-size: 12px; padding: 10px; width: 300px; }
      h2 { text-align: center; font-size: 15px; margin: 0 0 2px; }
      p  { text-align: center; font-size: 11px; color: #555; margin: 2px 0; }
      hr { border: none; border-top: 1px dashed #aaa; margin: 6px 0; }
      table { width: 100%; border-collapse: collapse; font-size: 11px; }
      th,td { padding: 3px 4px; text-align: right; }
      th { border-bottom: 1px dashed #ccc; font-weight: bold; }
      .total-row { font-weight: bold; font-size: 13px; display: flex; justify-content: space-between; margin: 4px 0; }
      .green { color: #059669; }
      .red   { color: #dc2626; }
      .logo  { max-width: 100px; max-height: 80px; margin: 0 auto 6px; display: block; }
      .center{ text-align: center; }
    </style></head><body>
    ${settings.store_logo ? '<img src="' + settings.store_logo + '" class="logo" />' : ''}
    <h2>${settings.store_name || 'KS POS Pro'}</h2>
    ${settings.store_phone ? '<p>' + settings.store_phone + '</p>' : ''}
    ${settings.store_address ? '<p>' + settings.store_address + '</p>' : ''}
    <hr/>
    <p style="font-weight:bold">${inv.invoice_number}</p>
    <p>${(inv.created_at || '').slice(0,16).replace('T',' ')}</p>
    <p>العميل: ${inv.customer_name || 'عميل نقدي'}</p>
    <p>الكاشير: ${inv.cashier_name || '—'}</p>
    <hr/>
    <table>
      <thead><tr><th>المنتج</th><th>ك</th><th>السعر</th><th>المجموع</th></tr></thead>
      <tbody>
        ${(inv.items || []).map(i => '<tr><td>' + i.product_name + '</td><td class="center">' + i.quantity + '</td><td>' + fmt(i.price) + '</td><td>' + fmt(i.total) + '</td></tr>').join('')}
      </tbody>
    </table>
    <hr/>
    <div class="total-row"><span>المجموع الفرعي</span><span>${fmt(inv.subtotal)} دينار</span></div>
    ${inv.discount > 0 ? '<div class="total-row"><span>الخصم</span><span class="red">-' + fmt(inv.discount) + ' دينار</span></div>' : ''}
    <div class="total-row green" style="font-size:15px"><span>الإجمالي</span><span>${fmt(inv.total)} دينار</span></div>
    ${inv.remaining > 0 ? '<div class="total-row red"><span>المتبقي</span><span>' + fmt(inv.remaining) + ' دينار</span></div>' : ''}
    <hr/>
    <p class="center">${settings.invoice_footer || 'شكراً لتعاملكم معنا'}</p>
    </body></html>
  `)
  win.document.close()
  setTimeout(() => win.print(), 300)
}

function InvoiceDetail({ inv, onClose }) {
  if (!inv) return null
  const fmt = n => (n || 0).toLocaleString('en-US')
  const api = window.api
  const [settings, setSettings] = useState({})
  useEffect(() => { api.settings?.get?.().then(s => setSettings(s || {})).catch(() => {}) }, [])

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ width: 560 }}>
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'rgba(99,102,241,0.2)' }}>
          <div>
            <h3 className="font-black text-sm" style={{ color: 'var(--text-1)' }}>تفاصيل الفاتورة</h3>
            <div className="badge badge-emerald text-xs mt-1">{inv.invoice_number}</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => printInvoice(inv, settings)}
              className="btn-neon py-1.5 px-3 text-xs flex items-center gap-1.5"
              style={{ background: 'rgba(16,185,129,0.1)', borderColor: 'rgba(16,185,129,0.3)', color: '#34d399' }}>
              {Icon.print} طباعة
            </button>
            <button onClick={onClose} className="btn-neon p-1.5 text-xs"
              style={{ padding: 6, border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', background: 'rgba(239,68,68,0.08)' }}>
              {Icon.close}
            </button>
          </div>
        </div>
        <div className="overflow-y-auto p-6 space-y-4">
          {/* Header Info */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'العميل',      val: inv.customer_name || 'عميل نقدي' },
              { label: 'الكاشير',     val: inv.cashier_name || '—' },
              { label: 'طريقة الدفع', val: payMap[inv.payment_method] || inv.payment_method, color: payClr[inv.payment_method] },
              { label: 'التاريخ',     val: (inv.created_at || '').slice(0, 16).replace('T', ' ') },
            ].map((f, i) => (
              <div key={i} className="rounded-xl p-3" style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.1)' }}>
                <div className="text-xs mb-1" style={{ color: 'var(--text-2)' }}>{f.label}</div>
                <div className="font-bold text-sm" style={{ color: f.color || 'var(--text-1)' }}>{f.val}</div>
              </div>
            ))}
          </div>

          {/* Items */}
          <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(99,102,241,0.15)' }}>
            <div className="px-4 py-2.5 font-bold text-xs" style={{ background: 'rgba(99,102,241,0.08)', color: 'var(--text-2)', borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
              المنتجات
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(99,102,241,0.08)' }}>
                  {['المنتج', 'السعر', 'الكمية', 'المجموع'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'right', fontSize: 11, color: 'var(--text-2)', fontWeight: 700 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(inv.items || []).map((item, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '10px 12px', color: 'var(--text-1)', fontSize: 13 }}>{item.product_name}</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-3)', fontSize: 13 }}>{fmt(item.price)}</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-3)', fontSize: 13 }}>{item.quantity}</td>
                    <td style={{ padding: '10px 12px', color: '#34d399', fontWeight: 700, fontSize: 13 }}>{fmt(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="rounded-xl p-4 space-y-2" style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)' }}>
            {[
              { label: 'المجموع الفرعي', val: fmt(inv.subtotal) + ' دينار', color: 'var(--text-3)' },
              { label: 'الخصم',          val: fmt(inv.discount)  + ' دينار', color: '#fcd34d' },
            ].map((r, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-2)' }}>{r.label}</span>
                <span style={{ color: r.color, fontWeight: 600 }}>{r.val}</span>
              </div>
            ))}
            <div className="neon-divider my-2" />
            <div className="flex justify-between">
              <span className="font-black" style={{ color: 'var(--text-1)' }}>الإجمالي</span>
              <span className="text-lg font-black" style={{ color: '#34d399' }}>{fmt(inv.total)} دينار</span>
            </div>
            {inv.remaining > 0 && (
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-2)' }}>المتبقي</span>
                <span style={{ color: '#f87171', fontWeight: 700 }}>{fmt(inv.remaining)} دينار</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Sales() {
  const today = new Date().toISOString().split('T')[0]
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading]   = useState(true)
  const [from, setFrom]         = useState(today)
  const [to, setTo]             = useState(today)
  const [search, setSearch]     = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [selectedInv, setSelectedInv] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    const data = await api.invoices.getAll({ from, to })
    setInvoices(data || [])
    setLoading(false)
  }, [from, to])

  useEffect(() => { load() }, [load])

  const openDetail = async (inv) => {
    const detail = await api.invoices.getById(inv.id)
    setSelectedInv(detail || inv)
  }

  const fmt = n => (n || 0).toLocaleString('en-US')

  const filtered = invoices.filter(inv => {
    const matchSearch = !search || inv.invoice_number?.includes(search) || inv.customer_name?.includes(search)
    const matchType   = !typeFilter || inv.type === typeFilter || inv.payment_method === typeFilter
    return matchSearch && matchType
  })

  const totalSales   = filtered.filter(i => i.type === 'sale').reduce((s, i) => s + (i.total || 0), 0)
  const totalReturns = filtered.filter(i => i.type === 'return').reduce((s, i) => s + (i.total || 0), 0)
  const totalPaid    = filtered.filter(i => i.type === 'sale').reduce((s, i) => s + (i.paid || 0), 0)
  const totalRemaining = filtered.reduce((s, i) => s + (i.remaining || 0), 0)

  const quickRanges = [
    { label: 'اليوم', from: today, to: today },
    { label: 'هذا الأسبوع', from: new Date(Date.now() - 6 * 86400000).toISOString().split('T')[0], to: today },
    { label: 'هذا الشهر', from: `${today.slice(0, 7)}-01`, to: today },
  ]

  return (
    <div className="flex flex-col h-full" style={{ background: 'transparent' }}>

      {/* ─── Header ─── */}
      <div className="flex-shrink-0 px-6 pt-5 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="section-title flex items-center gap-2">
              <span style={{ color: '#34d399' }}>{Icon.sales}</span> سجل المبيعات
            </h1>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-2)' }}>{filtered.length} فاتورة</p>
          </div>
          <div className="flex items-center gap-2">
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
                className="bg-transparent text-xs outline-none" style={{ color: 'var(--text-3)', width: 108, direction: 'ltr' }} />
              <span style={{ color: 'var(--text-2)' }}>—</span>
              <input type="date" value={to} onChange={e => setTo(e.target.value)}
                className="bg-transparent text-xs outline-none" style={{ color: 'var(--text-3)', width: 108, direction: 'ltr' }} />
            </div>
            <button onClick={load} className="btn-neon py-2 px-3">{Icon.refresh}</button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-4">
          {[
            { label: 'إجمالي المبيعات', val: `${fmt(totalSales)} دينار`, color: 'emerald', icon: '💰' },
            { label: 'المبلغ المحصّل',  val: `${fmt(totalPaid)} دينار`,  color: 'green',  icon: '✅' },
            { label: 'المرتجعات',        val: `${fmt(totalReturns)} دينار`, color: 'amber', icon: '↩️' },
            { label: 'المتبقي (آجل)',    val: `${fmt(totalRemaining)} دينار`, color: 'red',  icon: '⏳' },
          ].map((s, i) => (
            <div key={i} className={`stat-card ${s.color} animate-fadeIn`} style={{ animationDelay: `${i * 0.07}s` }}>
              <div className="text-xl mb-1">{s.icon}</div>
              <div className="text-xl font-black" style={{ color: 'var(--text-1)' }}>{s.val}</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-2)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3">
          <div className="relative max-w-xs">
            <span className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-2)' }}>{Icon.search}</span>
            <input className="input-neon pr-9" value={search}
              onChange={e => setSearch(e.target.value)} placeholder="رقم الفاتورة أو العميل..." />
          </div>
          <div className="flex rounded-xl overflow-hidden" style={{ border: '1px solid rgba(99,102,241,0.2)' }}>
            {[['', 'الكل'], ['sale', 'مبيعات'], ['return', 'مرتجعات'], ['suspended', 'معلقة']].map(([val, label]) => (
              <button key={val} onClick={() => setTypeFilter(val)}
                className="px-4 py-2 text-sm font-bold transition-all"
                style={typeFilter === val
                  ? { background: 'rgba(99,102,241,0.2)', color: '#34d399' }
                  : { background: 'transparent', color: 'var(--text-2)' }}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="neon-divider" />

      {/* ─── Table ─── */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {loading ? (
          <div className="space-y-2">
            {[...Array(8)].map((_, i) => <div key={i} className="skeleton h-14 rounded-xl" />)}
          </div>
        ) : (
          <div className="glass-card overflow-hidden">
            <table className="table-neon">
              <thead>
                <tr>
                  <th>#</th>
                  <th>رقم الفاتورة</th>
                  <th>العميل</th>
                  <th>الكاشير</th>
                  <th>النوع</th>
                  <th>طريقة الدفع</th>
                  <th>المجموع</th>
                  <th>المدفوع</th>
                  <th>المتبقي</th>
                  <th>الحالة</th>
                  <th>التاريخ</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={12} className="text-center py-14" style={{ color: 'var(--text-2)' }}>
                    <div style={{ fontSize: 36 }}>🧾</div>
                    <div className="mt-2">لا توجد فواتير</div>
                  </td></tr>
                )}
                {filtered.map((inv, i) => {
                  const isReturn    = inv.type === 'return'
                  const isSuspended = inv.status === 'suspended'
                  return (
                    <tr key={inv.id} className="animate-fadeIn" style={{ animationDelay: `${i * 0.02}s` }}
                      onClick={() => openDetail(inv)}>
                      <td style={{ color: 'var(--text-2)', width: 40 }}>{i + 1}</td>
                      <td>
                        <span className="font-mono text-xs badge badge-emerald">{inv.invoice_number}</span>
                      </td>
                      <td style={{ color: 'var(--text-1)' }}>{inv.customer_name || 'عميل نقدي'}</td>
                      <td style={{ color: 'var(--text-2)' }}>{inv.cashier_name || '—'}</td>
                      <td>
                        <span className={`badge ${isReturn ? 'badge-amber' : 'badge-green'}`}>
                          {isReturn ? '↩ مرتجع' : '🛒 بيع'}
                        </span>
                      </td>
                      <td>
                        {inv.payment_method && (
                          <span className="badge" style={{
                            background: `${payClr[inv.payment_method] || '#10b981'}15`,
                            color: payClr[inv.payment_method] || '#10b981',
                            border: `1px solid ${payClr[inv.payment_method] || '#10b981'}35`,
                          }}>
                            {payMap[inv.payment_method] || inv.payment_method}
                          </span>
                        )}
                      </td>
                      <td className="font-black" style={{ color: isReturn ? '#f87171' : '#34d399' }}>
                        {isReturn ? '-' : ''}{fmt(inv.total)} دينار
                      </td>
                      <td style={{ color: '#34d399' }}>{fmt(inv.paid)} دينار</td>
                      <td style={{ color: (inv.remaining || 0) > 0 ? '#f87171' : 'var(--text-2)' }}>
                        {fmt(inv.remaining)} دينار
                      </td>
                      <td>
                        <span className={`badge ${isSuspended ? 'badge-amber' : 'badge-green'}`}>
                          {isSuspended ? '⏸ معلقة' : '✓ مكتملة'}
                        </span>
                      </td>
                      <td className="text-xs" style={{ color: 'var(--text-2)' }}>
                        {(inv.created_at || '').slice(0, 16).replace('T', ' ')}
                      </td>
                      <td onClick={e => { e.stopPropagation(); openDetail(inv) }}>
                        <button className="btn-neon py-1.5 px-3 text-xs">{Icon.eye} تفاصيل</button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedInv && <InvoiceDetail inv={selectedInv} onClose={() => setSelectedInv(null)} />}
    </div>
  )
}

