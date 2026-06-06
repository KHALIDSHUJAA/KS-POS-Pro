import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'

const fmt = (n) => Number(n || 0).toLocaleString('en-US')

export default function PaymentModal({ total, items, discount, subtotal, userId, onClose, onSuccess }) {
  const api = window.api || { invoices: { create: async (d) => { console.log(d); return { success: true, invoiceNumber: 'INV-TEST-001' } } }, customers: { getAll: async () => [] } }

  const [method,    setMethod]    = useState('cash')   // cash | credit | mixed
  const [paid,      setPaid]      = useState(total)    // used for cash
  const [cashPart,  setCashPart]  = useState(0)        // used for mixed
  const [customers, setCustomers] = useState([])
  const [customerId, setCustomerId] = useState(null)
  const [customerSearch, setCustomerSearch] = useState('')
  const [showCustomers, setShowCustomers] = useState(false)
  const [loading,   setLoading]   = useState(false)
  const [settings, setSettings] = useState({})

  useEffect(() => {
    api.customers.getAll().then(setCustomers).catch(() => {})
    api.settings?.get?.().then(setSettings).catch(() => {})
  }, [])

  useEffect(() => {
    if (method === 'cash') {
      setPaid(total); setCashPart(0);
    } else if (method === 'mixed') {
      setPaid(0); setCashPart(Math.floor(total / 2)); // default half
    } else {
      setPaid(0); setCashPart(0);
    }
  }, [method, total])

  const remaining = method === 'mixed' ? 0 : Math.max(0, total - (parseFloat(paid) || 0))
  const change    = method === 'cash' ? Math.max(0, (parseFloat(paid) || 0) - total) : 0
  const creditPart = method === 'mixed' ? Math.max(0, total - (parseFloat(cashPart) || 0)) : 0

  const handlePay = async (print = false) => {
    if (method === 'cash' && (parseFloat(paid) || 0) < total) {
      toast.error('المبلغ المدفوع أقل من الإجمالي')
      return
    }
    if ((method === 'credit' || method === 'mixed') && !customerId) {
      toast.error('يجب تحديد عميل للجزء الآجل')
      return
    }

    setLoading(true)
    try {
      const paymentsArr = []
      if (method === 'cash') paymentsArr.push({ method: 'cash', amount: total })
      else if (method === 'credit') paymentsArr.push({ method: 'credit', amount: total })
      else if (method === 'mixed') {
        if (parseFloat(cashPart) > 0) paymentsArr.push({ method: 'cash', amount: parseFloat(cashPart) })
        if (creditPart > 0) paymentsArr.push({ method: 'credit', amount: creditPart })
      }

      const res = await api.invoices.create({
        user_id:        userId,
        customer_id:    customerId,
        type:           'sale',
        payment_method: method,
        subtotal,
        discount:       discount || 0,
        total,
        paid:           method === 'cash' ? Math.min(parseFloat(paid) || 0, total) : (method === 'mixed' ? parseFloat(cashPart)||0 : 0),
        remaining:      method === 'credit' ? total : (method === 'mixed' ? creditPart : 0),
        payments:       paymentsArr,
        items,
      })

      if (res.success) {
        if (print && res.invoiceNumber) printReceipt(res.invoiceNumber, items, total, method, cashPart, creditPart, settings)
        onSuccess(res.invoiceNumber)
      } else {
        toast.error(res.message || 'فشلت العملية')
      }
    } catch (e) {
      toast.error('حدث خطأ')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center"
         style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-md mx-4 rounded-2xl animate-fadeIn"
           style={{ background: 'var(--bg-card)', border: '1px solid #252840' }}>

        {/* رأس */}
        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="font-bold" style={{ color: 'var(--text-1)' }}>💳 إتمام الدفع</h3>
          <button onClick={onClose} style={{ color: 'var(--text-2)' }} className="hover:text-white transition-colors">✕</button>
        </div>

        <div className="p-5 space-y-4">
          {/* الإجمالي */}
          <div className="rounded-xl p-4 text-center" style={{ background: 'var(--bg-surface)', border: '1px solid #252840' }}>
            <div className="text-xs mb-1" style={{ color: 'var(--text-2)' }}>المبلغ المستحق</div>
            <div className="text-3xl font-black" style={{ color: '#10b981' }}>
              {fmt(total)} <span className="text-base font-normal" style={{ color: 'var(--text-2)' }}>دينار</span>
            </div>
          </div>

          {/* طريقة الدفع */}
          <div>
            <label className="text-xs font-semibold mb-2 block" style={{ color: 'var(--text-3)' }}>طريقة الدفع</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'cash',   label: '💵 نقد',  color: '#10b981' },
                { id: 'mixed',  label: '⚖️ متعدد', color: '#3b82f6' },
                { id: 'credit', label: '📋 آجل',  color: '#f59e0b' },
              ].map(m => (
                <button key={m.id} onClick={() => setMethod(m.id)}
                  className="py-3 rounded-xl text-sm font-bold transition-all"
                  style={{
                    background: method === m.id ? `${m.color}20` : 'var(--bg-surface)',
                    border:     `2px solid ${method === m.id ? m.color : 'var(--border)'}`,
                    color:      method === m.id ? m.color : 'var(--text-2)',
                  }}>
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* العميل */}
          <div className="relative">
            <label className="text-xs font-semibold mb-2 block" style={{ color: 'var(--text-3)' }}>
              العميل {method !== 'cash' ? <span className="text-red-400">*</span> : <span className="text-[10px] opacity-70">(اختياري للنقدي)</span>}
            </label>
            <input
              type="text"
              placeholder="ابحث بالاسم أو الهاتف..."
              value={customerSearch}
              onFocus={() => setShowCustomers(true)}
              onChange={e => {
                setCustomerSearch(e.target.value)
                setCustomerId(null)
                setShowCustomers(true)
              }}
              className="w-full px-3 py-2.5 rounded-xl text-sm outline-none transition-all"
              style={{ background: 'var(--bg-surface)', border: showCustomers ? '1px solid #3b82f6' : '1px solid #252840', color: 'var(--text-1)' }}
            />
            
            {showCustomers && (
              <>
                <div className="fixed inset-0 z-[90]" onClick={() => setShowCustomers(false)}></div>
                <div className="absolute z-[100] w-full mt-1 max-h-48 overflow-y-auto rounded-xl shadow-lg border"
                     style={{ background: '#1a1d2d', borderColor: 'var(--border)' }}>
                  {customers.filter(c => !customerSearch || c.name.toLowerCase().includes(customerSearch.toLowerCase()) || (c.phone && c.phone.includes(customerSearch))).map(c => (
                    <div key={c.id} className="px-3 py-2.5 hover:bg-white/5 cursor-pointer flex justify-between items-center border-b border-white/5 last:border-0 relative z-[100]"
                         onClick={() => {
                           setCustomerId(c.id)
                           setCustomerSearch(c.name)
                           setShowCustomers(false)
                         }}>
                      <span className="font-bold text-sm" style={{ color: 'var(--text-1)' }}>{c.name}</span>
                      <span className="text-xs" style={{ color: 'var(--text-3)' }} dir="ltr">{c.phone && `${c.phone} | `} {fmt(c.balance)} دينار</span>
                    </div>
                  ))}
                  {customers.filter(c => !customerSearch || c.name.toLowerCase().includes(customerSearch.toLowerCase()) || (c.phone && c.phone.includes(customerSearch))).length === 0 && (
                    <div className="px-3 py-3 text-xs text-center" style={{ color: 'var(--text-3)' }}>لا توجد نتائج مطابقة</div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* المبلغ المقسم (متعدد) */}
          {method === 'mixed' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold mb-2 block" style={{ color: 'var(--text-3)' }}>الجزء النقدي</label>
                <input
                  type="number"
                  value={cashPart}
                  onChange={e => setCashPart(e.target.value)}
                  min={0}
                  max={total}
                  className="w-full px-4 py-3 rounded-xl text-lg font-bold text-center outline-none"
                  style={{ background: 'var(--bg-surface)', border: '2px solid #3b82f6', color: '#93c5fd' }}
                />
              </div>
              <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)' }}>
                <div className="text-xs mb-0.5" style={{ color: '#f59e0b' }}>الجزء الآجل</div>
                <div className="font-black text-lg mt-1 block" style={{ color: '#fcd34d' }}>{fmt(creditPart)}</div>
              </div>
            </div>
          )}

          {/* المبلغ المدفوع (نقد فقط) */}
          {method === 'cash' && (
            <>
              <div>
                <label className="text-xs font-semibold mb-2 block" style={{ color: 'var(--text-3)' }}>المبلغ المدفوع</label>
                <input
                  type="number"
                  value={paid}
                  onChange={e => setPaid(e.target.value)}
                  min={0}
                  className="w-full px-4 py-3 rounded-xl text-lg font-bold text-center outline-none"
                  style={{ background: 'var(--bg-surface)', border: '2px solid #10b981', color: '#34d399' }}
                  autoFocus
                />
              </div>
              {/* أزرار سريعة */}
              <div className="grid grid-cols-4 gap-1.5">
                {[total, 5000, 10000, 25000].map(v => (
                  <button key={v} onClick={() => setPaid(v)}
                    className="py-1.5 rounded-lg text-xs font-bold transition-all hover:opacity-80"
                    style={{ background: 'var(--border)', color: 'var(--text-3)' }}>
                    {fmt(v)}
                  </button>
                ))}
              </div>
              {/* الباقي / الزيادة */}
              <div className="grid grid-cols-2 gap-2">
                {remaining > 0 && (
                  <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
                    <div className="text-xs mb-0.5" style={{ color: '#ef4444' }}>المتبقي</div>
                    <div className="font-black text-sm" style={{ color: '#ef4444' }}>{fmt(remaining)}</div>
                  </div>
                )}
                {change > 0 && (
                  <div className="rounded-xl p-3 text-center" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}>
                    <div className="text-xs mb-0.5" style={{ color: '#10b981' }}>الزيادة</div>
                    <div className="font-black text-sm" style={{ color: '#10b981' }}>{fmt(change)}</div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* أزرار الإجراء */}
        <div className="grid grid-cols-2 gap-3 p-5 pt-0">
          <button onClick={() => handlePay(true)} disabled={loading}
            className="py-4 rounded-xl text-lg font-bold text-white transition-all flex items-center justify-center gap-2"
            style={{ background: 'var(--bg-surface)', border: '1px solid #252840', color: 'var(--text-3)' }}>
            🖨️ دفع + طباعة
          </button>
          <button onClick={() => handlePay(false)} disabled={loading}
            className="py-4 rounded-xl text-lg font-black transition-all flex items-center justify-center gap-2"
            style={{
              background: 'linear-gradient(135deg,#10b981,#059669)',
              boxShadow: '0 4px 15px rgba(16,185,129,0.3)',
              color: 'white',
            }}>
            {loading
              ? <><svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="white" strokeWidth="4" strokeOpacity="0.3"/><path d="M12 2a10 10 0 0110 10" stroke="white" strokeWidth="4" strokeLinecap="round"/></svg> جاري...</>
              : '✅ تأكيد الدفع'
            }
          </button>
        </div>
      </div>
    </div>
  )
}

function printReceipt(invoiceNum, items, total, method, cashPart, creditPart, settings = {}) {
  const fmt = (n) => Number(n || 0).toLocaleString('en-US')
  const win = window.open('', '_blank', 'width=300,height=600')
  win.document.write(`
    <html dir="rtl"><head><meta charset="UTF-8">
    <style>
      body { font-family: 'Cairo',sans-serif; font-size:12px; margin:0; padding:8px; }
      h2 { text-align:center; margin:0 0 4px; font-size:16px; }
      p  { text-align:center; margin:2px 0; font-size:11px; color:#555; }
      hr { border:none; border-top:1px dashed #ccc; margin:6px 0; }
      table { width:100%; border-collapse:collapse; font-size:11px; }
      th { border-bottom:1px dashed #ccc; padding:2px 0; }
      td { padding:2px 0; }
      .total { font-size:14px; font-weight:bold; }
      .center { text-align:center; }
      .logo { max-width: 140px; max-height: 140px; margin: 0 auto 10px; display: block; object-fit: contain; }
    </style></head><body>
    ${settings.store_logo ? '<img src="' + settings.store_logo + '" class="logo" />' : ''}
    <h2>${settings.store_name || 'محلات أبو علاء'}</h2>
    ${settings.store_phone ? '<p>' + settings.store_phone + '</p>' : ''}
    <p>${invoiceNum}</p>
    <p>${new Date().toLocaleString('en-US')}</p>
    <hr/>
    <table><tr><th>الصنف</th><th>ك</th><th>السعر</th></tr>
    ${items.map(i => '<tr><td>' + i.name + '</td><td class="center">' + i.quantity + '</td><td>' + fmt(i.total) + '</td></tr>').join('')}
    </table>
    <div class="total center">الإجمالي: ${fmt(total)} دينار</div>
    <div class="center" style="font-size:11px;color:#555">
      ${method === 'cash' ? 'نقد' : method === 'credit' ? 'آجل' : 'متعدد (نقد: '+fmt(cashPart)+' | آجل: '+fmt(creditPart)+')'}
    </div>
    <hr/>
    <p>${settings.invoice_footer || 'شكراً لتعاملكم معنا'}</p>
    </body></html>
  `)
  win.document.close()
  win.print()
}

