import { useState, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'

const api = window.api

const Icon = {
  plus:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>,
  edit:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2"/></svg>,
  trash:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="2"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" stroke="currentColor" strokeWidth="2"/></svg>,
  search:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/><path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  close:   <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>,
  user:    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>,
  phone:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 10.8 19.79 19.79 0 01.22 2.18 2 2 0 012.18 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.91a16 16 0 006.72 6.72l1.28-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" stroke="currentColor" strokeWidth="2"/></svg>,
  pay:     <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  save:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2"/><polyline points="17 21 17 13 7 13 7 21" stroke="currentColor" strokeWidth="2"/><polyline points="7 3 7 8 15 8" stroke="currentColor" strokeWidth="2"/></svg>,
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

function SupplierForm({ supplier, onSave, onClose }) {
  const [form, setForm] = useState({
    name: '', phone: '', address: '', notes: '', balance: '0',
    ...supplier,
    balance: supplier?.balance?.toString() || '0',
  })
  const [saving, setSaving] = useState(false)
  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.name) return toast.error('اسم المورد مطلوب')
    setSaving(true)
    try {
      const data = { ...form, balance: parseFloat(form.balance) || 0 }
      const res = supplier?.id
        ? await api.suppliers.update(data)
        : await api.suppliers.create(data)
      if (res.success) { toast.success('تم الحفظ'); onSave() }
      else toast.error(res.message)
    } finally { setSaving(false) }
  }

  return (
    <div className="space-y-4">
      <Field label="اسم المورد *">
        <input className="input-neon" value={form.name} onChange={e => upd('name', e.target.value)} placeholder="شركة فلان..." />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="رقم الهاتف">
          <input className="input-neon" value={form.phone || ''} onChange={e => upd('phone', e.target.value)} placeholder="07700000000" dir="ltr" />
        </Field>
        <Field label="الرصيد الافتتاحي (دينار) (إذا كان المطلوب له)">
          <input className="input-neon" type="number" disabled={!!supplier?.id} value={form.balance} onChange={e => upd('balance', e.target.value)} />
        </Field>
      </div>
      <Field label="العنوان">
        <input className="input-neon" value={form.address || ''} onChange={e => upd('address', e.target.value)} placeholder="بغداد, ..." />
      </Field>
      <Field label="ملاحظات">
        <textarea className="input-neon resize-none" rows={3} value={form.notes || ''} onChange={e => upd('notes', e.target.value)} placeholder="ملاحظات اختيارية..." />
      </Field>
      <div className="flex gap-3">
        <button onClick={handleSave} disabled={saving}
          className="btn-neon flex-1"
          style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', color: '#fff', padding: '11px' }}>
          {saving ? '...' : <>{Icon.save} حفظ المورد</>}
        </button>
        <button onClick={onClose} className="btn-neon px-5"
          style={{ border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', background: 'rgba(239,68,68,0.08)' }}>
          إلغاء
        </button>
      </div>
    </div>
  )
}

function PaymentModal({ supplier, onClose, onSaved }) {
  const [amount, setAmount] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    const amt = parseFloat(amount)
    if (!amt || amt <= 0) return toast.error('أدخل مبلغاً صحيحاً')
    setSaving(true)
    try {
      const res = await api.suppliers.addPayment({ supplierId: supplier.id, amount: amt, method: 'cash', userId: null })
      if (res.success) {
        toast.success(`تم تسجيل دفعة ${amt.toLocaleString('en-US')} دينار`)
        onSaved()
      } else toast.error(res.message)
    } finally { setSaving(false) }
  }

  const remaining = Math.max(0, supplier.balance || 0)

  return (
    <div className="space-y-4">
      <div className="rounded-xl p-4" style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
        <div className="text-sm mb-1" style={{ color: 'var(--text-3)' }}>المبلغ المستحق للمورد</div>
        <div className="text-2xl font-black" style={{ color: '#818cf8' }}>{remaining.toLocaleString('en-US')} دينار</div>
      </div>
      <div>
        <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-2)' }}>مبلغ الدفعة من الصندوق</label>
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
          style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', color: '#fff', padding: '11px' }}>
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

function SupplierCard({ s, onEdit, onPay, onDelete, i }) {
  const balance = s.balance || 0
  const color = '#8b5cf6'

  return (
    <div className="glass-card p-4 animate-fadeIn" style={{ animationDelay: `${i * 0.05}s` }}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm"
            style={{ background: `${color}20`, border: `1px solid ${color}40`, color: color }}>
            {s.name[0]}
          </div>
          <div>
            <div className="font-black text-sm" style={{ color: 'var(--text-1)' }}>{s.name}</div>
            {s.phone && <div className="text-xs flex items-center gap-1" style={{ color: 'var(--text-2)' }}>
              {Icon.phone} {s.phone}
            </div>}
          </div>
        </div>
      </div>

      <div className="rounded-lg p-2.5 mb-3" style={{ background: balance > 0 ? 'rgba(239,68,68,0.08)' : 'rgba(16,185,129,0.08)', border: `1px solid ${balance > 0 ? 'rgba(239,68,68,0.2)' : 'rgba(16,185,129,0.2)'}` }}>
        <div className="flex justify-between items-center">
          <span className="text-xs" style={{ color: 'var(--text-2)' }}>المتبقي للمورد</span>
          <span className="font-black text-sm" style={{ color: balance > 0 ? '#f87171' : '#34d399' }}>
            {Math.abs(balance).toLocaleString('en-US')} دينار
          </span>
        </div>
      </div>

      <div className="flex gap-1.5">
        <button onClick={() => onEdit(s)} className="btn-neon flex-1 py-1.5 text-xs">{Icon.edit} تعديل</button>
        {balance > 0 && (
          <button onClick={() => onPay(s)} className="btn-neon py-1.5 px-3 text-xs"
            style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.3)', color: '#818cf8' }}>
            {Icon.pay} دسداد
          </button>
        )}
        <button onClick={() => onDelete(s)} className="btn-neon py-1.5 px-2.5 text-xs"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}>
          {Icon.trash}
        </button>
      </div>
    </div>
  )
}

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [modal, setModal]         = useState(null)
  const [editItem, setEditItem]   = useState(null)
  const [payItem, setPayItem]     = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    const data = await api.suppliers.getAll()
    const sorted = data.filter(s => s.name.includes(search) || (s.phone && s.phone.includes(search)))
    setSuppliers(sorted)
    setLoading(false)
  }, [search])

  useEffect(() => { load() }, [load])

  const handleDelete = async (s) => {
    if (!window.confirm(`حذف المورد "${s.name}"؟`)) return
    const res = await api.suppliers.delete(s.id)
    res.success ? toast.success('تم الحذف') : toast.error(res.message)
    load()
  }

  const totalDebt = suppliers.reduce((s, c) => s + (c.balance > 0 ? c.balance : 0), 0)

  return (
    <div className="flex flex-col h-full" style={{ background: 'transparent' }}>
      <div className="flex-shrink-0 px-6 pt-5 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="section-title flex items-center gap-2">
              <span style={{ color: '#8b5cf6' }}>{Icon.user}</span> إدارة الموردين
            </h1>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-2)' }}>{suppliers.length} مورد مسجل</p>
          </div>
          <button onClick={() => { setEditItem(null); setModal('add') }}
            className="btn-neon"
            style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', border: 'none', color: '#fff', padding: '9px 20px', fontSize: 13 }}>
            {Icon.plus} مورد جديد
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4 max-w-lg">
          <div className={`stat-card violet animate-fadeIn`}>
            <div className="text-xl mb-1">🏢</div>
            <div className="text-xl font-black" style={{ color: 'var(--text-1)' }}>{suppliers.length}</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-2)' }}>إجمالي الموردين</div>
          </div>
          <div className={`stat-card red animate-fadeIn`} style={{ animationDelay: `0.1s` }}>
            <div className="text-xl mb-1">💸</div>
            <div className="text-xl font-black" style={{ color: 'var(--text-1)' }}>{totalDebt.toLocaleString('en-US')} دينار</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-2)' }}>الدين الإجمالي للموردين</div>
          </div>
        </div>

        <div className="relative max-w-sm">
          <span className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-2)' }}>{Icon.search}</span>
          <input className="input-neon pr-9" value={search}
            onChange={e => setSearch(e.target.value)} placeholder="بحث عن مورد..." />
        </div>
      </div>

      <div className="neon-divider" />

      <div className="flex-1 overflow-y-auto px-6 py-4">
        {loading ? (
          <div className="grid grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-40 rounded-xl" />)}
          </div>
        ) : suppliers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64" style={{ color: 'var(--text-2)' }}>
            <div style={{ fontSize: 48 }}>🏢</div>
            <div className="mt-3 font-bold">لا يوجد موردين</div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-4">
            {suppliers.map((s, i) => (
              <SupplierCard key={s.id} s={s} i={i}
                onEdit={s => { setEditItem(s); setModal('edit') }}
                onPay={s => { setPayItem(s); setModal('pay') }}
                onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'edit' ? '✏️ تعديل المورد' : '➕ مورد جديد'}
          onClose={() => setModal(null)}>
          <SupplierForm supplier={modal === 'edit' ? editItem : null}
            onSave={() => { setModal(null); load() }}
            onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal === 'pay' && payItem && (
        <Modal title={`💰 تسديد للمورد — ${payItem.name}`} onClose={() => setModal(null)} width="420px">
          <PaymentModal supplier={payItem}
            onClose={() => setModal(null)}
            onSaved={() => { setModal(null); load() }} />
        </Modal>
      )}
    </div>
  )
}

