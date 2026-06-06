import { useState, useEffect, useCallback, useRef } from 'react'
import toast from 'react-hot-toast'
import * as XLSX from 'xlsx'

const api = window.api

// ─── Icons ────────────────────────────────────────────
const Icon = {
  plus:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>,
  edit:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  trash:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  search:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/><path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  box:     <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" stroke="currentColor" strokeWidth="1.8"/><polyline points="3.27 6.96 12 12.01 20.73 6.96" stroke="currentColor" strokeWidth="1.8"/><line x1="12" y1="22.08" x2="12" y2="12" stroke="currentColor" strokeWidth="1.8"/></svg>,
  close:   <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>,
  tag:     <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" stroke="currentColor" strokeWidth="2"/><line x1="7" y1="7" x2="7.01" y2="7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>,
  save:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2"/><polyline points="17 21 17 13 7 13 7 21" stroke="currentColor" strokeWidth="2"/><polyline points="7 3 7 8 15 8" stroke="currentColor" strokeWidth="2"/></svg>,
  warn:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="2"/><line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="17" x2="12.01" y2="17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>,
  grid:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/><rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/><rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/><rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/></svg>,
  list:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><line x1="8" y1="6" x2="21" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="8" y1="12" x2="21" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="8" y1="18" x2="21" y2="18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="3" y1="6" x2="3.01" y2="6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/><line x1="3" y1="12" x2="3.01" y2="12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/><line x1="3" y1="18" x2="3.01" y2="18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>,
}

const COLORS = ['#10b981','#8b5cf6','#ec4899','#f59e0b','#10b981','#06b6d4','#ef4444','var(--text-2)']

// ─── Modal مشترك ─────────────────────────────────────
function Modal({ title, onClose, children, width = '520px' }) {
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ width }}>
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'rgba(99,102,241,0.2)' }}>
          <h3 className="font-black text-base" style={{ color: 'var(--text-1)' }}>{title}</h3>
          <button onClick={onClose} className="btn-neon btn-danger p-1.5 rounded-lg text-xs"
            style={{ padding: '6px', minWidth: 'auto' }}>{Icon.close}</button>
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

// ─── نموذج منتج ──────────────────────────────────────
function ProductForm({ product, categories, onSave, onClose }) {
  const [form, setForm] = useState({
    name: '', barcode: '', category_id: '', color: '',
    size: '', price: '', cost: '', stock: '', min_stock: '5', image: '',
    ...product
  })
  const [saving, setSaving] = useState(false)

  const upd = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) return toast.error('حجم الصورة يجب أن لا يتجاوز 2MB')
    const reader = new FileReader()
    reader.onload = (evt) => upd('image', evt.target.result)
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if (!form.name || !form.price) return toast.error('اسم المنتج والسعر مطلوبان')
    setSaving(true)
    try {
      const data = {
        ...form,
        price: parseFloat(form.price) || 0,
        cost: parseFloat(form.cost) || 0,
        stock: parseInt(form.stock) || 0,
        min_stock: parseInt(form.min_stock) || 5,
        category_id: form.category_id || null,
      }
      const res = product?.id
        ? await api.products.update(data)
        : await api.products.create(data)
      if (res.success) {
        toast.success(product?.id ? 'تم التعديل' : 'تم إضافة المنتج')
        onSave()
      } else toast.error(res.message || 'خطأ')
    } finally { setSaving(false) }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        {/* الصورة */}
        <div className="col-span-2 flex flex-col items-center justify-center mb-2">
          <label className="cursor-pointer group relative w-24 h-24 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center overflow-hidden transition-all"
                 style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-card)' }}>
            {form.image ? (
              <>
                <img src={form.image} alt="Product" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                  <span className="text-white text-xs font-bold">تغيير الصورة</span>
                </div>
              </>
            ) : (
              <>
                <span className="text-2xl mb-1 opacity-50">📷</span>
                <span className="text-[10px] opacity-50 font-bold">إضافة صورة</span>
              </>
            )}
            <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
          </label>
        </div>

        <div className="col-span-2">
          <Field label="اسم المنتج *">
            <input className="input-neon" value={form.name} onChange={e => upd('name', e.target.value)} placeholder="Samsung Galaxy A54..." />
          </Field>
        </div>
        <Field label="الباركود">
          <input className="input-neon" value={form.barcode} onChange={e => upd('barcode', e.target.value)} placeholder="8901234567890" />
        </Field>
        <Field label="الفئة">
          <select className="input-neon" value={form.category_id || ''} onChange={e => upd('category_id', e.target.value)}>
            <option value="">-- بدون فئة --</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="سعر البيع (دينار) *">
          <input className="input-neon" type="number" value={form.price} onChange={e => upd('price', e.target.value)} placeholder="0" />
        </Field>
        <Field label="سعر التكلفة (دينار)">
          <input className="input-neon" type="number" value={form.cost} onChange={e => upd('cost', e.target.value)} placeholder="0" />
        </Field>
        <Field label="المخزون الحالي">
          <input className="input-neon" type="number" value={form.stock} onChange={e => upd('stock', e.target.value)} placeholder="0" />
        </Field>
        <Field label="الحد الأدنى للمخزون">
          <input className="input-neon" type="number" value={form.min_stock} onChange={e => upd('min_stock', e.target.value)} placeholder="5" />
        </Field>
        <Field label="اللون">
          <input className="input-neon" value={form.color} onChange={e => upd('color', e.target.value)} placeholder="أسود، أبيض..." />
        </Field>
        <Field label="المقاس">
          <input className="input-neon" value={form.size} onChange={e => upd('size', e.target.value)} placeholder="6.4 إنش، عام..." />
        </Field>
      </div>

      {/* حساب الربح */}
      {form.price && form.cost && (
        <div className="rounded-xl p-3 mt-2" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
          <div className="flex justify-between text-sm">
            <span style={{ color: 'var(--text-2)' }}>هامش الربح</span>
            <span style={{ color: '#34d399', fontWeight: 700 }}>
              {((parseFloat(form.price||0) - parseFloat(form.cost||0)) / parseFloat(form.price||1) * 100).toFixed(1)}% — {(parseFloat(form.price||0) - parseFloat(form.cost||0)).toLocaleString('en-US')} دينار
            </span>
          </div>
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button onClick={handleSave} disabled={saving}
          className="btn-neon btn-primary flex-1"
          style={{ background: 'linear-gradient(135deg, #10b981, #34d399)', border: 'none', color: '#fff', padding: '11px' }}>
          {saving ? '⏳ جاري الحفظ...' : <>{Icon.save} حفظ المنتج</>}
        </button>
        <button onClick={onClose} className="btn-neon btn-danger px-5">إلغاء</button>
      </div>
    </div>
  )
}

// ─── نموذج فئة ───────────────────────────────────────
function CategoryForm({ cat, onSave, onClose }) {
  const [name, setName] = useState(cat?.name || '')
  const [color, setColor] = useState(cat?.color || '#10b981')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!name) return toast.error('اسم الفئة مطلوب')
    setSaving(true)
    try {
      const res = cat?.id
        ? await api.categories.update({ id: cat.id, name, color })
        : await api.categories.create({ name, color })
      if (res.success) { toast.success('تم الحفظ'); onSave() }
      else toast.error(res.message)
    } finally { setSaving(false) }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-2)' }}>اسم الفئة *</label>
        <input className="input-neon" value={name} onChange={e => setName(e.target.value)} placeholder="موبايلات، اكسسوارات..." />
      </div>
      <div>
        <label className="block text-xs font-bold mb-2" style={{ color: 'var(--text-2)' }}>اللون</label>
        <div className="flex gap-2 flex-wrap">
          {COLORS.map(c => (
            <button key={c} onClick={() => setColor(c)}
              className="w-8 h-8 rounded-lg transition-all"
              style={{ background: c, border: color === c ? `2px solid white` : `2px solid transparent`,
                       boxShadow: color === c ? `0 0 10px ${c}80` : 'none' }} />
          ))}
        </div>
        <div className="flex items-center gap-2 mt-2">
          <div className="w-6 h-6 rounded-md" style={{ background: color }} />
          <span className="text-xs" style={{ color: 'var(--text-2)' }}>{color}</span>
        </div>
      </div>
      <div className="flex gap-3">
        <button onClick={handleSave} disabled={saving}
          className="btn-neon flex-1"
          style={{ background: `${color}20`, border: `1px solid ${color}60`, color, fontWeight: 700, padding: '11px' }}>
          {saving ? '...' : <>{Icon.save} حفظ</>}
        </button>
        <button onClick={onClose} className="btn-neon btn-danger px-5">إلغاء</button>
      </div>
    </div>
  )
}

// ─── الصفحة الرئيسية ──────────────────────────────────
export default function Products() {
  const [products, setProducts]       = useState([])
  const [categories, setCategories]   = useState([])
  const [loading, setLoading]         = useState(true)
  const [search, setSearch]           = useState('')
  const [catFilter, setCatFilter]     = useState('')
  const [viewMode, setViewMode]       = useState('table') // 'table' | 'grid'
  const [modal, setModal]             = useState(null)    // null | 'add' | 'edit' | 'cat'
  const [editItem, setEditItem]       = useState(null)
  const [editCat, setEditCat]         = useState(null)
  const [activeTab, setActiveTab]     = useState('products') // 'products' | 'categories'
  const [page, setPage]               = useState(1)
  const itemsPerPage = 80

  useEffect(() => { setPage(1) }, [products, viewMode, activeTab])
  
  const fileInputRef = useRef(null)

  const handleExportExcel = async () => {
    try {
      const all = await api.products.getAll()
      const data = all.map(p => ({
        'الباركود': p.barcode || '',
        'اسم المنتج': p.name || '',
        'الفئة': p.category_name || '',
        'سعر التكلفة': p.cost || 0,
        'سعر البيع': p.price || 0,
        'المخزون': p.stock || 0,
        'اللون': p.color || '',
        'المقاس': p.size || ''
      }))
      const ws = XLSX.utils.json_to_sheet(data)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, "المنتجات")
      XLSX.writeFile(wb, "products.xlsx")
      toast.success('تم التصدير إلى Excel بنجاح')
    } catch (e) {
      toast.error('حدث خطأ أثناء التصدير')
    }
  }

  const handleImportExcel = (e) => {
    const file = e.target.files[0]
    if (!file) return;
    const reader = new FileReader()
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        const mappedRows = data.map(row => ({
          barcode: row['الباركود']?.toString() || row['barcode']?.toString() || '',
          name: row['اسم المنتج'] || row['الاسم'] || row['name'] || 'منتج بدون اسم',
          cost: parseFloat(row['سعر التكلفة'] || row['التكلفة'] || row['cost']) || 0,
          price: parseFloat(row['سعر البيع'] || row['السعر'] || row['price']) || 0,
          stock: parseInt(row['المخزون'] || row['stock']) || 0
        }))
        
        const res = await api.products.import(mappedRows)
        if (res.success) {
          toast.success(`تم استيراد ${res.count} منتج بنجاح!`)
          load()
        } else {
          toast.error(res.message || 'خطأ في الاستيراد')
        }
      } catch (err) {
        toast.error('ملف Excel غير صالح')
      }
      e.target.value = null 
    }
    reader.readAsBinaryString(file)
  }

  const load = useCallback(async () => {
    setLoading(true)
    const [prods, cats] = await Promise.all([
      api.products.getAll({ search, category_id: catFilter || undefined }),
      api.categories.getAll()
    ])
    setProducts(prods)
    setCategories(cats)
    setLoading(false)
  }, [search, catFilter])

  useEffect(() => { load() }, [load])

  const handleDelete = async (p) => {
    if (!window.confirm(`حذف "${p.name}"؟`)) return
    const res = await api.products.delete(p.id)
    res.success ? toast.success('تم الحذف') : toast.error(res.message)
    load()
  }

  const handleDeleteCat = async (c) => {
    if (!window.confirm(`حذف الفئة "${c.name}"؟`)) return
    const res = await api.categories.delete(c.id)
    res.success ? toast.success('تم الحذف') : toast.error(res.message)
    load()
  }

  const fmt = n => (n || 0).toLocaleString('en-US')
  const lowStock = products.filter(p => p.stock <= p.min_stock).length
  const totalValue = products.reduce((s, p) => s + (p.stock * p.cost), 0)

  return (
    <div className="flex flex-col h-full" style={{ background: 'transparent' }}>

      {/* ─── Header ─── */}
      <div className="flex-shrink-0 px-6 pt-5 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="section-title flex items-center gap-2">
              <span style={{ color: '#34d399' }}>{Icon.box}</span> إدارة المنتجات
            </h1>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-2)' }}>
              {products.length} منتج — {categories.length} فئة
            </p>
          </div>
          <div className="flex gap-2">
            <input type="file" accept=".xlsx, .xls" style={{display: 'none'}} ref={fileInputRef} onChange={handleImportExcel} />
            <button onClick={() => fileInputRef.current?.click()}
              className="btn-neon" style={{ padding: '9px 16px', fontSize: 13, borderColor: 'rgba(16,185,129,0.3)', color: '#10b981' }}>
              📥 استيراد Excel
            </button>
            <button onClick={handleExportExcel}
              className="btn-neon" style={{ padding: '9px 16px', fontSize: 13, borderColor: 'rgba(59,130,246,0.3)', color: '#3b82f6' }}>
              📤 تصدير Excel
            </button>
            <button onClick={() => { setEditCat(null); setModal('cat') }}
              className="btn-neon" style={{ padding: '9px 16px', fontSize: 13 }}>
              {Icon.plus} فئة جديدة
            </button>
            <button onClick={() => { setEditItem(null); setModal('add') }}
              className="btn-neon btn-primary"
              style={{ padding: '9px 16px', fontSize: 13, background: 'linear-gradient(135deg,#10b981,#34d399)', border: 'none', color: '#fff' }}>
              {Icon.plus} منتج جديد
            </button>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-4 gap-3 mb-4">
          {[
            { label: 'إجمالي المنتجات', val: products.length, color: 'emerald', icon: '📦' },
            { label: 'قيمة المخزون',    val: fmt(totalValue) + ' دينار', color: 'cyan', icon: '💰' },
            { label: 'مخزون منخفض',    val: lowStock, color: lowStock > 0 ? 'red' : 'green', icon: '⚠️' },
            { label: 'الفئات',          val: categories.length, color: 'amber', icon: '🏷️' },
          ].map((s, i) => (
            <div key={i} className={`stat-card ${s.color} animate-fadeIn`} style={{ animationDelay: `${i * 0.07}s` }}>
              <div className="flex items-center justify-between mb-1">
                <span style={{ fontSize: 20 }}>{s.icon}</span>
                <span className={`badge badge-${s.color === 'emerald' ? 'emerald' : s.color === 'cyan' ? 'cyan' : s.color === 'red' ? 'red' : s.color === 'green' ? 'green' : 'amber'}`} style={{ fontSize: 10 }}>
                  {s.color}
                </span>
              </div>
              <div className="text-xl font-black mt-2" style={{ color: 'var(--text-1)' }}>{s.val}</div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-2)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs + Search */}
        <div className="flex items-center gap-3">
          <div className="flex rounded-xl p-1" style={{ background: 'rgba(13,17,23,0.8)', border: '1px solid rgba(99,102,241,0.15)' }}>
            {['products', 'categories'].map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className="px-4 py-2 rounded-lg text-sm font-bold transition-all"
                style={activeTab === tab
                  ? { background: 'linear-gradient(135deg,rgba(99,102,241,0.3),rgba(129,140,248,0.2))', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.35)' }
                  : { color: 'var(--text-2)', border: '1px solid transparent' }}>
                {tab === 'products' ? '📦 المنتجات' : '🏷️ الفئات'}
              </button>
            ))}
          </div>

          {activeTab === 'products' && (
            <>
              <div className="relative flex-1 max-w-sm">
                <span className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-2)' }}>{Icon.search}</span>
                <input className="input-neon pr-9" value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="بحث بالاسم أو الباركود..." />
              </div>
              <select className="input-neon" style={{ width: 160 }} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
                <option value="">كل الفئات</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <div className="flex rounded-lg overflow-hidden" style={{ border: '1px solid rgba(99,102,241,0.2)' }}>
                {[['table', Icon.list], ['grid', Icon.grid]].map(([mode, ic]) => (
                  <button key={mode} onClick={() => setViewMode(mode)}
                    className="px-3 py-2.5 transition-all"
                    style={viewMode === mode
                      ? { background: 'rgba(99,102,241,0.2)', color: '#34d399' }
                      : { background: 'transparent', color: 'var(--text-2)' }}>
                    {ic}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="neon-divider" />

      {/* ─── Content ─── */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {loading ? (
          <div className="space-y-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton h-14 rounded-xl" />
            ))}
          </div>
        ) : activeTab === 'categories' ? (
          // ─ الفئات ─
          <div className="grid grid-cols-3 gap-4">
            {categories.map(cat => (
              <div key={cat.id} className="glass-card p-4 animate-fadeIn">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${cat.color}20`, border: `1px solid ${cat.color}40` }}>
                    <span style={{ color: cat.color, fontSize: 18 }}>{Icon.tag}</span>
                  </div>
                  <div>
                    <div className="font-black" style={{ color: 'var(--text-1)' }}>{cat.name}</div>
                    <div className="text-xs" style={{ color: 'var(--text-2)' }}>
                      {products.filter(p => p.category_id === cat.id).length} منتج
                    </div>
                  </div>
                </div>
                <div className="h-1 rounded-full mb-3" style={{ background: `${cat.color}40` }}>
                  <div className="h-full rounded-full" style={{ background: cat.color, width: '60%' }} />
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setEditCat(cat); setModal('cat') }}
                    className="btn-neon flex-1 py-2 text-xs">
                    {Icon.edit} تعديل
                  </button>
                  <button onClick={() => handleDeleteCat(cat)}
                    className="btn-neon btn-danger py-2 px-3 text-xs">
                    {Icon.trash}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : viewMode === 'grid' ? (
          // ─ Grid View ─
          <>
            <div className="grid grid-cols-4 gap-3">
              {products.slice(0, page * itemsPerPage).map((p, i) => (
                <div key={p.id} className="product-card animate-fadeIn">
                  <div className="flex items-start justify-between mb-2">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                      style={{ background: `${p.category_color || '#10b981'}20`, border: `1px solid ${p.category_color || '#10b981'}30` }}>
                      <span style={{ fontSize: 16 }}>📱</span>
                    </div>
                    <span className={`badge ${p.stock <= p.min_stock ? 'badge-red' : 'badge-green'}`} style={{ fontSize: 10 }}>
                      {p.stock}
                    </span>
                  </div>
                  <div className="font-bold text-sm mb-1 truncate" style={{ color: 'var(--text-1)' }}>{p.name}</div>
                  <div className="text-xs mb-2" style={{ color: 'var(--text-2)' }}>{p.category_name || '—'}</div>
                  <div className="font-black" style={{ color: '#34d399' }}>{fmt(p.price)} دينار</div>
                  <div className="flex gap-1 mt-3">
                    <button onClick={() => { setEditItem(p); setModal('edit') }}
                      className="btn-neon flex-1 py-1.5 text-xs">{Icon.edit}</button>
                    <button onClick={() => handleDelete(p)}
                      className="btn-neon btn-danger py-1.5 px-2 text-xs">{Icon.trash}</button>
                  </div>
                </div>
              ))}
            </div>
            {products.length > page * itemsPerPage && (
              <div className="flex justify-center mt-6">
                <button onClick={() => setPage(p => p + 1)} className="btn-neon px-8 py-2">
                  عرض المزيد
                </button>
              </div>
            )}
          </>
        ) : (
          // ─ Table View ─
          <div className="glass-card overflow-hidden">
            <table className="table-neon">
              <thead>
                <tr>
                  <th>المنتج</th>
                  <th>الباركود</th>
                  <th>الفئة</th>
                  <th>سعر البيع</th>
                  <th>التكلفة</th>
                  <th>المخزون</th>
                  <th>الربح %</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 && (
                  <tr><td colSpan={8} className="text-center py-12" style={{ color: 'var(--text-2)' }}>
                    لا توجد منتجات
                  </td></tr>
                )}
                {products.slice(0, page * itemsPerPage).map((p, i) => {
                  const margin = p.price > 0 ? ((p.price - p.cost) / p.price * 100).toFixed(1) : 0
                  const isLow = p.stock <= p.min_stock
                  return (
                    <tr key={p.id} className="animate-fadeIn">
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                               style={{ background: `${p.category_color || '#10b981'}20`, border: `1px solid ${p.category_color || '#10b981'}30` }}>
                            📱
                          </div>
                          <div>
                            <div className="font-bold text-sm" style={{ color: 'var(--text-1)' }}>{p.name}</div>
                            {p.color && <div className="text-xs" style={{ color: 'var(--text-2)' }}>{p.color} {p.size && `· ${p.size}`}</div>}
                          </div>
                        </div>
                      </td>
                      <td><span className="font-mono text-xs" style={{ color: 'var(--text-2)' }}>{p.barcode || '—'}</span></td>
                      <td>
                        {p.category_name
                          ? <span className="badge" style={{ background: `${p.category_color}20`, color: p.category_color, border: `1px solid ${p.category_color}40` }}>{p.category_name}</span>
                          : <span style={{ color: 'var(--text-2)' }}>—</span>}
                      </td>
                      <td><span className="font-black" style={{ color: '#34d399' }}>{fmt(p.price)}</span></td>
                      <td><span style={{ color: 'var(--text-3)' }}>{fmt(p.cost)}</span></td>
                      <td>
                        <span className={`badge ${isLow ? 'badge-red' : 'badge-green'}`}>
                          {isLow ? Icon.warn : null} {p.stock}
                        </span>
                      </td>
                      <td>
                        <span style={{ color: margin > 20 ? '#34d399' : margin > 10 ? '#fcd34d' : '#f87171', fontWeight: 700 }}>
                          {margin}%
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-1.5">
                          <button onClick={() => { setEditItem(p); setModal('edit') }}
                            className="btn-neon py-1.5 px-3 text-xs">{Icon.edit} تعديل</button>
                          <button onClick={() => handleDelete(p)}
                            className="btn-neon btn-danger py-1.5 px-2 text-xs">{Icon.trash}</button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {products.length > page * itemsPerPage && (
              <div className="flex justify-center p-4 border-t" style={{ borderColor: 'rgba(99,102,241,0.1)' }}>
                <button onClick={() => setPage(p => p + 1)} className="btn-neon px-8 py-2">
                  عرض المزيد
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── Modals ─── */}
      {(modal === 'add' || modal === 'edit') && (
        <Modal title={modal === 'edit' ? '✏️ تعديل المنتج' : '➕ منتج جديد'}
          onClose={() => setModal(null)} width="560px">
          <ProductForm product={modal === 'edit' ? editItem : null}
            categories={categories}
            onSave={() => { setModal(null); load() }}
            onClose={() => setModal(null)} />
        </Modal>
      )}
      {modal === 'cat' && (
        <Modal title={editCat ? '✏️ تعديل الفئة' : '➕ فئة جديدة'}
          onClose={() => setModal(null)} width="380px">
          <CategoryForm cat={editCat}
            onSave={() => { setModal(null); load() }}
            onClose={() => setModal(null)} />
        </Modal>
      )}
    </div>
  )
}

