import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import * as XLSX from 'xlsx'

const api = window.api

const Icon = {
  plus:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>,
  edit:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2"/></svg>,
  trash:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="2"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" stroke="currentColor" strokeWidth="2"/></svg>,
  search:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/><path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  close:   <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>,
  user:    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" stroke="currentColor" strokeWidth="1.8"/></svg>,
  phone:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.8 19.79 19.79 0 01.22 2.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.72 6.72l1.28-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" stroke="currentColor" strokeWidth="2"/></svg>,
  money:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="2"/><path d="M2 10h20" stroke="currentColor" strokeWidth="2"/></svg>,
  pay:     <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  save:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2"/><polyline points="17 21 17 13 7 13 7 21" stroke="currentColor" strokeWidth="2"/><polyline points="7 3 7 8 15 8" stroke="currentColor" strokeWidth="2"/></svg>,
  history: <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><polyline points="12 8 12 12 14 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M3.05 11a9 9 0 101.12-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><polyline points="3 3 3 7 7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  excel:   <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" stroke="currentColor" strokeWidth="2"/><path d="M14 2v6h6M8 13l4 4M12 13l-4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
}

function Modal({ title, onClose, children, width = '520px' }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ width }}>
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'rgba(99,102,241,0.2)' }}>
          <h3 className="font-black text-base" style={{ color: 'var(--text-1)' }}>{title}</h3>
          <button onClick={onClose} className="btn-neon p-1.5 rounded-lg"
            style={{ padding: '6px', minWidth: 'auto', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', background: 'rgba(239,68,68,0.1)' }}>
            {Icon.close}
          </button>
        </div>
        <div className="overflow-y-auto flex-1 p-6">{children}</div>
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-2)' }}>{label}</label>
      {children}
    </div>
  )
}

function CustomerForm({ customer, onSave, onClose }) {
  const [form, setForm] = useState({
    name: '', phone: '', credit_limit: '0', type: 'cash', notes: '',
    ...customer,
    credit_limit: customer?.credit_limit?.toString() || '0',
  })
  const [saving, setSaving] = useState(false)
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.name) return toast.error('اسم العميل مطلوب')
    setSaving(true)
    try {
      const data = { ...form, credit_limit: parseFloat(form.credit_limit) || 0 }
      const res = customer?.id
        ? await api.customers.update(data)
        : await api.customers.create(data)
      if (res.success) { toast.success('تم الحفظ'); onSave() }
      else toast.error(res.message)
    } finally { setSaving(false) }
  }

  return (
    <div className="space-y-4">
      <Field label="اسم العميل *">
        <input className="input-neon" value={form.name} onChange={e => upd('name', e.target.value)} placeholder="محمد أحمد..." />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="رقم الهاتف">
          <input className="input-neon" value={form.phone || ''} onChange={e => upd('phone', e.target.value)} placeholder="07700000000" dir="ltr" />
        </Field>
        <Field label="نوع العميل">
          <select className="input-neon" value={form.type} onChange={e => upd('type', e.target.value)}>
            <option value="cash">نقدي</option>
            <option value="credit">آجل</option>
            <option value="vip">VIP</option>
          </select>
        </Field>
      </div>
      {form.type === 'credit' && (
        <Field label="حد الائتمان (دينار)">
          <input className="input-neon" type="number" value={form.credit_limit} onChange={e => upd('credit_limit', e.target.value)} />
        </Field>
      )}
      <Field label="ملاحظات">
        <textarea className="input-neon resize-none" rows={3} value={form.notes || ''} onChange={e => upd('notes', e.target.value)} placeholder="ملاحظات اختيارية..." />
      </Field>
      <div className="flex gap-3">
        <button onClick={handleSave} disabled={saving}
          className="btn-neon flex-1"
          style={{ background: 'linear-gradient(135deg,#10b981,#34d399)', border: 'none', color: '#fff', padding: '11px' }}>
          {saving ? '...' : <>{Icon.save} حفظ العميل</>}
        </button>
        <button onClick={onClose} className="btn-neon px-5"
          style={{ border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', background: 'rgba(239,68,68,0.08)' }}>
          إلغاء
        </button>
      </div>
    </div>
  )
}

// ─── نافذة تسجيل دفعة ────────────────────────────────
function PaymentModal({ customer, onClose, onSaved }) {
  const [amount, setAmount] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    const amt = parseFloat(amount)
    if (!amt || amt <= 0) return toast.error('أدخل مبلغاً صحيحاً')
    setSaving(true)
    try {
      // تعديل رصيد العميل
      const newBalance = (customer.balance || 0) + amt
      const res = await api.customers.update({ ...customer, balance: newBalance })
      if (res.success) {
        toast.success(`تم تسجيل دفعة ${amt.toLocaleString('en-US')} دينار`)
        onSaved()
      } else toast.error(res.message)
    } finally { setSaving(false) }
  }

  const remaining = Math.abs(customer.balance || 0)

  return (
    <div className="space-y-4">
      <div className="rounded-xl p-4" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
        <div className="text-sm mb-1" style={{ color: 'var(--text-3)' }}>المبلغ المطلوب</div>
        <div className="text-2xl font-black" style={{ color: '#f87171' }}>{remaining.toLocaleString('en-US')} دينار</div>
      </div>
      <div>
        <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-2)' }}>مبلغ الدفعة</label>
        <input className="input-neon text-lg font-bold" type="number"
          value={amount} onChange={e => setAmount(e.target.value)}
          placeholder="0" />
        <div className="flex gap-2 mt-2">
          {[remaining, remaining / 2, 50000, 100000].filter(v => v > 0).slice(0, 4).map(v => (
            <button key={v} onClick={() => setAmount(Math.round(v).toString())}
              className="btn-neon text-xs py-1.5 px-3">
              {Math.round(v).toLocaleString('en-US')}
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-3">
        <button onClick={handleSave} disabled={saving}
          className="btn-neon flex-1"
          style={{ background: 'linear-gradient(135deg,#10b981,#34d399)', border: 'none', color: '#fff', padding: '11px' }}>
          {saving ? '...' : <>{Icon.pay} تسجيل الدفعة</>}
        </button>
        <button onClick={onClose} className="btn-neon px-5"
          style={{ border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', background: 'rgba(239,68,68,0.08)' }}>
          إلغاء
        </button>
      </div>
    </div>
  )
}

// ─── بطاقة العميل ────────────────────────────────────
function CustomerCard({ c, onEdit, onPay, onDelete, i }) {
  const balance = c.balance || 0
  const typeColor = { cash: '#10b981', credit: '#ef4444', vip: '#f59e0b' }[c.type] || '#10b981'
  const typeLabel = { cash: 'نقدي', credit: 'آجل', vip: 'VIP' }[c.type] || c.type

  return (
    <div className="glass-card p-4 animate-fadeIn" style={{ animationDelay: `${i * 0.05}s` }}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm"
            style={{ background: `${typeColor}20`, border: `1px solid ${typeColor}40`, color: typeColor }}>
            {c.name[0]}
          </div>
          <div>
            <div className="font-black text-sm" style={{ color: 'var(--text-1)' }}>{c.name}</div>
            {c.phone && <div className="text-xs flex items-center gap-1" style={{ color: 'var(--text-2)' }}>
              {Icon.phone} {c.phone}
            </div>}
          </div>
        </div>
        <span className="badge" style={{ background: `${typeColor}15`, color: typeColor, border: `1px solid ${typeColor}35` }}>
          {typeLabel}
        </span>
      </div>

      {c.type === 'credit' && (
        <div className="rounded-lg p-2.5 mb-3" style={{ background: balance < 0 ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)', border: `1px solid ${balance < 0 ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}` }}>
          <div className="flex justify-between items-center">
            <span className="text-xs" style={{ color: 'var(--text-2)' }}>الرصيد</span>
            <span className="font-black text-sm" style={{ color: balance < 0 ? '#f87171' : '#34d399' }}>
              {Math.abs(balance).toLocaleString('en-US')} دينار
              <span className="text-xs font-normal mr-1">{balance < 0 ? 'مديون' : 'دائن'}</span>
            </span>
          </div>
          {c.credit_limit > 0 && (
            <>
              <div className="h-1.5 rounded-full mt-2 overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                <div className="h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, Math.abs(balance) / c.credit_limit * 100)}%`, background: balance < 0 ? '#ef4444' : '#10b981' }} />
              </div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-2)' }}>
                الحد: {c.credit_limit.toLocaleString('en-US')} دينار
              </div>
            </>
          )}
        </div>
      )}

      <div className="flex gap-1.5">
        <button onClick={() => onEdit(c)} className="btn-neon flex-1 py-1.5 text-xs">{Icon.edit} تعديل</button>
        {c.type === 'credit' && balance < 0 && (
          <button onClick={() => onPay(c)} className="btn-neon py-1.5 px-3 text-xs"
            style={{ background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.3)', color: '#34d399' }}>
            {Icon.pay}
          </button>
        )}
        <button onClick={() => onDelete(c)} className="btn-neon py-1.5 px-2.5 text-xs"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}>
          {Icon.trash}
        </button>
      </div>
    </div>
  )
}

// ─── الصفحة ────────────────────────────────────────────
export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [modal, setModal]         = useState(null) // null | 'add' | 'edit' | 'pay'
  const [editItem, setEditItem]   = useState(null)
  const [payItem, setPayItem]     = useState(null)
  const [importing, setImporting] = useState(false)

  const handleImport = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setImporting(true)

    const reader = new FileReader()
    reader.onload = async (evt) => {
      try {
        const data = new Uint8Array(evt.target.result)
        const workbook = XLSX.read(data, { type: 'array' })
        const sheetName = workbook.SheetNames[0]
        const worksheet = workbook.Sheets[sheetName]
        const rows = XLSX.utils.sheet_to_json(worksheet)

        const mappedRows = rows.map(r => ({
          name: r['الاسم'] || r['name'] || r['Name'],
          phone: r['الهاتف'] || r['phone'] || r['Phone'] || '',
          credit_limit: parseFloat(r['حد الائتمان'] || r['الحد'] || r['credit_limit']) || 0,
          balance: parseFloat(r['الرصيد'] || r['balance']) || 0,
          type: r['النوع'] === 'آجل' ? 'credit' : r['النوع'] === 'VIP' ? 'vip' : 'cash',
          notes: r['ملاحظات'] || r['notes'] || ''
        })).filter(r => r.name)

        if (!mappedRows.length) {
           toast.error('لم يتم العثور على بيانات صالحة (تحقق من وجود حقل "الاسم")')
           setImporting(false)
           return
        }

        const res = await api.customers.import(mappedRows)
        if (res.success) {
          toast.success(`تم استيراد ${res.count} عميل بنجاح`)
          load()
        } else {
          toast.error(res.message || 'فشل الاستيراد')
        }
      } catch (err) {
        toast.error('خطأ في قراءة الملف')
      } finally {
        setImporting(false)
      }
    }
    reader.readAsArrayBuffer(file)
    e.target.value = ''
  }

  const load = useCallback(async () => {
    setLoading(true)
    const data = await api.customers.getAll({ search, type: typeFilter || undefined })
    setCustomers(data)
    setLoading(false)
  }, [search, typeFilter])

  useEffect(() => { load() }, [load])

  const handleDelete = async (c) => {
    if (!window.confirm(`حذف "${c.name}"؟`)) return
    const res = await api.customers.delete(c.id)
    res.success ? toast.success('تم الحذف') : toast.error(res.message)
    load()
  }

  const totalDebt     = customers.filter(c => c.balance < 0).reduce((s, c) => s + Math.abs(c.balance), 0)
  const creditCount   = customers.filter(c => c.type === 'credit').length
  const vipCount      = customers.filter(c => c.type === 'vip').length

  return (
    <div className="flex flex-col h-full" style={{ background: 'transparent' }}>

      {/* ─── Header ─── */}
      <div className="flex-shrink-0 px-6 pt-5 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="section-title flex items-center gap-2">
              <span style={{ color: '#34d399' }}>{Icon.user}</span> إدارة العملاء
            </h1>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-2)' }}>{customers.length} عميل مسجل</p>
          </div>
          <div className="flex items-center gap-2">
            <div>
              <input type="file" id="import-excel" accept=".xlsx, .xls" onChange={handleImport} className="hidden" />
              <label htmlFor="import-excel" className="btn-neon cursor-pointer flex items-center gap-2"
                style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)', color: '#60a5fa', padding: '9px 15px', fontSize: 13, opacity: importing ? 0.7 : 1, margin: 0 }}>
                {importing ? '⏳ جاري...' : <>{Icon.excel} رفع إكسل</>}
              </label>
            </div>
            <button onClick={() => { setEditItem(null); setModal('add') }}
              className="btn-neon"
              style={{ background: 'linear-gradient(135deg,#10b981,#34d399)', border: 'none', color: '#fff', padding: '9px 20px', fontSize: 13 }}>
              {Icon.plus} عميل جديد
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-4">
          {[
            { label: 'إجمالي العملاء', val: customers.length, color: 'emerald', icon: '👥' },
            { label: 'عملاء آجل',      val: creditCount,      color: 'amber',  icon: '⏳' },
            { label: 'عملاء VIP',      val: vipCount,         color: 'cyan',   icon: '⭐' },
            { label: 'إجمالي الديون',  val: `${totalDebt.toLocaleString('en-US')} دينار`, color: 'red', icon: '💸' },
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
          <div className="relative flex-1 max-w-sm">
            <span className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-2)' }}>{Icon.search}</span>
            <input className="input-neon pr-9" value={search}
              onChange={e => setSearch(e.target.value)} placeholder="بحث بالاسم أو الهاتف..." />
          </div>
          <div className="flex rounded-xl overflow-hidden" style={{ border: '1px solid rgba(99,102,241,0.2)' }}>
            {[['', 'الكل'], ['cash', 'نقدي'], ['credit', 'آجل'], ['vip', 'VIP']].map(([val, label]) => (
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

      {/* ─── Content ─── */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {loading ? (
          <div className="grid grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-40 rounded-xl" />)}
          </div>
        ) : customers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64" style={{ color: 'var(--text-2)' }}>
            <div style={{ fontSize: 48 }}>👥</div>
            <div className="mt-3 font-bold">لا يوجد عملاء</div>
            <div className="text-sm mt-1">ابدأ بإضافة عميل جديد</div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {customers.map((c, i) => (
              <CustomerCard key={c.id} c={c} i={i}
                onEdit={c => { setEditItem(c); setModal('edit') }}
                onPay={c => { setPayItem(c); setModal('pay') }}
                onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {/* ─── Modals ─── */}
      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'edit' ? '✏️ تعديل العميل' : '➕ عميل جديد'}
          onClose={() => setModal(null)}>
          <CustomerForm customer={modal === 'edit' ? editItem : null}
            onSave={() => { setModal(null); load() }}
            onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal === 'pay' && payItem && (
        <Modal title={`💰 تسجيل دفعة — ${payItem.name}`} onClose={() => setModal(null)} width="420px">
          <PaymentModal customer={payItem}
            onClose={() => setModal(null)}
            onSaved={() => { setModal(null); load() }} />
        </Modal>
      )}
    </div>
  )
}

