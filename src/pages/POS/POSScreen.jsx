import { useState, useEffect, useRef, useCallback } from 'react'
import { useCartStore } from '../../store/cartStore'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'
import PaymentModal from './PaymentModal'
import SuspendedModal from './SuspendedModal'
import CalculatorModal from './CalculatorModal'

// ─────────────────────────────────────────
//  الـ Hook الوهمي لمحاكاة البيانات (بدون Electron)
// ─────────────────────────────────────────
function useApi() {
  return window.api || {
    products: {
      getAll: async (f) => MOCK_PRODUCTS.filter(p =>
        (!f?.category_id || p.category_id === f.category_id) &&
        (!f?.search || p.name.includes(f.search) || p.barcode?.includes(f.search))
      ),
      search: async (q) => MOCK_PRODUCTS.filter(p => p.name.includes(q) || p.barcode === q),
    },
    categories: { getAll: async () => MOCK_CATS },
    invoices: {
      create: async (d) => { console.log('INVOICE:', d); return { success: true, invoiceNumber: 'INV001' } },
      suspend: async (d) => ({ success: true }),
      getSuspended: async () => [],
    },
    customers: { getAll: async () => [] },
  }
}

const MOCK_CATS = [
  { id: 1, name: 'موبايلات',   color: '#10b981' },
  { id: 2, name: 'اكسسوارات', color: '#f59e0b' },
  { id: 3, name: 'شواحن',      color: '#10b981' },
  { id: 4, name: 'سماعات',     color: '#ef4444' },
]
const MOCK_PRODUCTS = [
  { id: 1, barcode: '8901234567890', name: 'Samsung Galaxy A54', category_id: 1, size: '6.4 إنش', color: 'أسود',  price: 450000, cost: 380000, stock: 10 },
  { id: 2, barcode: '8901234567891', name: 'iPhone 15',           category_id: 1, size: '6.1 إنش', color: 'أبيض', price: 1200000, cost: 1050000, stock: 5 },
  { id: 3, barcode: '8901234567892', name: 'كيس حماية iPhone',    category_id: 2, size: 'عام',    color: 'شفاف', price: 15000, cost: 8000, stock: 50 },
  { id: 4, barcode: '8901234567893', name: 'شاحن 65W',            category_id: 3, size: 'عام',    color: 'أبيض', price: 25000, cost: 15000, stock: 30 },
  { id: 5, barcode: '8901234567894', name: 'سماعة بلوتوث',        category_id: 4, size: 'عام',    color: 'أسود', price: 85000, cost: 60000, stock: 15 },
  { id: 6, barcode: '8901234567895', name: 'Samsung Galaxy S24',  category_id: 1, size: '6.2 إنش', color: 'بنفسجي', price: 850000, cost: 720000, stock: 8 },
  { id: 7, barcode: '8901234567896', name: 'كيس سيليكون',         category_id: 2, size: 'عام',    color: 'أسود', price: 12000, cost: 6000, stock: 40 },
  { id: 8, barcode: '8901234567897', name: 'شاحن لاسلكي',         category_id: 3, size: 'عام',    color: 'أبيض', price: 35000, cost: 22000, stock: 20 },
]

// ─────────────────────────────────────────
//  تنسيق الأرقام
// ─────────────────────────────────────────
const fmt = (n) => Number(n || 0).toLocaleString('en-US')

// ═══════════════════════════════════════════
//  المكون الرئيسي
// ═══════════════════════════════════════════
export default function POSScreen() {
  const api = useApi()
  const user = useAuthStore(s => s.user)
  const cart = useCartStore()

  const [products,    setProducts]    = useState([])
  const [categories,  setCategories]  = useState([])
  const [activeCat,   setActiveCat]   = useState(null)
  const [search,      setSearch]      = useState('')
  const [loading,     setLoading]     = useState(false)
  const [showPayment, setShowPayment] = useState(false)
  const [showSuspended, setShowSuspended] = useState(false)
  const [showCalculator, setShowCalculator] = useState(false)
  const [highlightId, setHighlightId] = useState(null)
  const [displayCount, setDisplayCount] = useState(80)
  
  // ── Numpad State ──
  const [numpadValue, setNumpadValue] = useState('')
  const [selectedItemId, setSelectedItemId] = useState(null)
  const [numpadTarget, setNumpadTarget] = useState('qty') // 'qty' or 'discount'

  // ── Barcode Scanner State ──
  const [barcodeBuffer, setBarcodeBuffer] = useState('')
  const [isFullscreen, setIsFullscreen] = useState(false)

  // ── Settings (for POS background) ──
  const [settings, setSettings] = useState({})

  const searchRef = useRef(null)

  // ── جلب البيانات ──
  const loadCategories = useCallback(async () => {
    const cats = await api.categories.getAll()
    setCategories(cats)
  }, [])

  const loadProducts = useCallback(async () => {
    setLoading(true)
    const prods = await api.products.getAll({
      category_id: activeCat || undefined,
      search: search || undefined,
    })
    setProducts(prods)
    setDisplayCount(80)
    setLoading(false)
  }, [activeCat, search])

  useEffect(() => { loadCategories() }, [])
  useEffect(() => {
    // Load settings for POS background
    window.api?.settings?.get?.().then(s => setSettings(s || {})).catch(() => {})
  }, [])
  useEffect(() => {
    const timer = setTimeout(loadProducts, 200)
    return () => clearTimeout(timer)
  }, [loadProducts])

  // ── مستمع الباركود ──
  useEffect(() => {
    let timeoutId;
    const handleKeyDown = (e) => {
      // تجاهل إذا كان يكتب في مربع بحث
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      
      if (e.key === 'Enter') {
        if (barcodeBuffer.length > 2) {
          const found = products.find(p => p.barcode === barcodeBuffer);
          if (found) {
            handleAddProduct(found);
          } else {
            toast.error('لم يتم العثور على الباركود');
          }
        }
        setBarcodeBuffer('');
      } else if (e.key.length === 1) {
        setBarcodeBuffer(prev => prev + e.key);
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => setBarcodeBuffer(''), 100);
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      clearTimeout(timeoutId)
    }
  }, [barcodeBuffer, products])

  // ── وضع الشاشة الكاملة ──
  useEffect(() => {
    if (isFullscreen) document.body.classList.add('pos-fullscreen')
    else document.body.classList.remove('pos-fullscreen')
    return () => document.body.classList.remove('pos-fullscreen')
  }, [isFullscreen])

  // ── إضافة للسلة ──
  const playBeep = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1300, ctx.currentTime); // Real high-pitch cashier scanner beep
      
      gainNode.gain.setValueAtTime(0, ctx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.005); // Rapid rise
      gainNode.gain.setValueAtTime(0.15, ctx.currentTime + 0.06);   // Hold volume
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.075); // Crisp cut-off
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.075);
    } catch(e) {}
  };

  const playSuccessSound = () => {
    try {
      const audio = new Audio('/cash-register.mp3');
      audio.play().catch(e => {});
    } catch(e) {}
  };

  const handleAddProduct = (product) => {
    if (product.stock <= 0) {
      toast.error(`${product.name} — نفد المخزون!`)
      return
    }
    
    // Check inside store if it exceeds stock during addition
    const success = cart.addItem(product)
    if (!success) {
      toast.error('وصلت للحد الأقصى المتاح من المخزون')
      return;
    }
    
    playBeep()
    setHighlightId(product.id)
    setTimeout(() => setHighlightId(null), 600)
  }

  // ── مسح البحث عند تغيير الفئة ──
  const handleCatChange = (id) => {
    setActiveCat(id)
    setSearch('')
    searchRef.current?.focus()
  }

  // ── Numpad Handlers ──
  const numpadDigit = (d) => {
    const newVal = numpadValue + d
    setNumpadValue(newVal)
    // Live apply to target
    const num = parseInt(newVal, 10)
    if (numpadTarget === 'discount') {
      cart.setDiscount(num)
    } else if (selectedItemId && num > 0) {
      cart.updateQty(selectedItemId, num)
    }
  }

  const numpadClear = () => {
    setNumpadValue('')
    if (numpadTarget === 'discount') {
      cart.setDiscount(0)
    }
  }

  const numpadRepeat = () => {
    // Re-add the last item in the cart
    if (cart.items.length > 0) {
      const lastItem = cart.items[cart.items.length - 1]
      const product = products.find(p => p.id === lastItem.product_id)
      if (product) {
        handleAddProduct(product)
      }
    }
  }

  // Auto-select first item if needed
  const handleCartItemSelect = (productId) => {
    setSelectedItemId(productId)
    setNumpadTarget('qty')
    setNumpadValue('')
  }

  const subtotal = cart.getSubtotal()
  const total    = cart.getTotal()

  return (
    <div className="flex h-full overflow-hidden relative">

      {/* خلفية نقطة البيع المخصصة */}
      {settings.pos_background ? (
        <div className="absolute inset-0 z-0">
          <img src={settings.pos_background} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0" style={{ background: 'var(--glass-shine)' }} />
        </div>
      ) : (
        <div className="absolute inset-0 z-0 bg-transparent" />
      )}

      {/* ══════════════ الجانب الأيسر: المنتجات ══════════════ */}
      <div className="flex flex-col flex-1 overflow-hidden p-3 gap-3 relative z-[1]">

        {/* شريط البحث */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <svg className="absolute top-1/2 -translate-y-1/2 right-3" width="16" height="16" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="8" stroke="#475569" strokeWidth="2"/>
              <path d="M21 21l-4.35-4.35" stroke="#475569" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <input
              ref={searchRef}
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="بحث بالاسم أو الباركود..."
              className="w-full pr-9 pl-4 py-2.5 rounded-xl text-sm outline-none"
              style={{ background: 'var(--bg-card)', border: '1px solid #252840', color: 'var(--text-1)' }}
              onFocus={e => e.target.style.borderColor = '#10b981'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
            {search && (
              <button onClick={() => setSearch('')}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--text-2)' }}>✕</button>
            )}
          </div>
          {/* أزرار العنوان */}
          <div className="flex gap-2">
            <button onClick={() => setIsFullscreen(v => !v)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ background: 'var(--bg-surface)', border: '1px solid #252840', color: isFullscreen ? '#10b981' : '#10b981' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {isFullscreen ? 'تصغير الشاشة' : 'وضع الكاشير'}
            </button>
            <button onClick={() => setShowSuspended(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ background: 'var(--bg-surface)', border: '1px solid #252840', color: '#f59e0b' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <rect x="2" y="3" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="2"/>
                <path d="M8 21h8M12 17v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              معلقة
            </button>
            <button onClick={() => setShowCalculator(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:brightness-110"
              style={{ background: 'var(--bg-surface)', border: '1px solid #252840', color: '#38bdf8' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <rect x="4" y="2" width="16" height="20" rx="2" stroke="currentColor" strokeWidth="2"/>
                <path d="M8 6h8M8 10h2M14 10h2M8 14h2M14 14h2M8 18h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              حاسبة
            </button>
          </div>
        </div>

        {/* الفئات */}
        <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
          <CategoryBtn active={!activeCat} onClick={() => handleCatChange(null)} color="#10b981">
            الكل
          </CategoryBtn>
          {categories.map(cat => (
            <CategoryBtn key={cat.id} active={activeCat === cat.id}
              onClick={() => handleCatChange(cat.id)} color={cat.color}>
              {cat.name}
            </CategoryBtn>
          ))}
        </div>

        {/* شبكة المنتجات */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <svg className="animate-spin" width="32" height="32" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="#252840" strokeWidth="4"/>
                <path d="M12 2a10 10 0 0110 10" stroke="#10b981" strokeWidth="4" strokeLinecap="round"/>
              </svg>
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 gap-2" style={{ color: 'var(--text-2)' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
              <p className="text-sm">لا توجد منتجات</p>
            </div>
          ) : (
            <>
              <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))' }}>
                {products.slice(0, displayCount).map(p => (
                  <ProductCard key={p.id} product={p}
                    highlighted={highlightId === p.id}
                    inCart={cart.items.find(i => i.product_id === p.id)}
                    onClick={() => handleAddProduct(p)} />
                ))}
              </div>
              {products.length > displayCount && (
                <div className="flex justify-center mt-6 mb-4">
                  <button onClick={() => setDisplayCount(c => c + 80)} 
                    className="px-6 py-2.5 rounded-xl text-sm font-bold transition-all hover:bg-white/10"
                    style={{ background: 'var(--bg-surface)', color: '#34d399', border: '1px solid #252840' }}>
                    عرض المزيد من المنتجات...
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* ══════════════ الجانب الأيمن: السلة ══════════════ */}
      <div className="flex flex-col w-80 flex-shrink-0 border-r relative z-[2]" style={{ background: 'var(--bg-card)', backdropFilter: 'blur(12px)', borderLeftColor: 'var(--border)' }}>

        {/* رأس السلة */}
        <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <span className="font-bold text-base" style={{ color: 'var(--text-1)' }}>
            🛍️ سلة المشتريات
          </span>
          <div className="flex items-center gap-2">
            {cart.items.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                    style={{ background: 'rgba(99,102,241,0.2)', color: '#34d399' }}>
                {cart.items.reduce((s, i) => s + i.quantity, 0)} صنف
              </span>
            )}
            {cart.items.length > 0 && (
              <>
                <div className="flex gap-1" dir="ltr">
                  <button onClick={cart.undo} disabled={cart.historyIndex <= 0}
                    className="w-6 h-6 flex items-center justify-center rounded-md font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:bg-emerald-500/10"
                    style={{ color: '#34d399', background: 'rgba(99,102,241,0.1)' }} title="تراجع">↩</button>
                  <button onClick={cart.redo} disabled={cart.historyIndex >= cart.history.length - 1}
                    className="w-6 h-6 flex items-center justify-center rounded-md font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed hover:bg-emerald-500/10"
                    style={{ color: '#34d399', background: 'rgba(99,102,241,0.1)' }} title="تقدم">↪</button>
                </div>
                <button onClick={() => { cart.clear(); toast('تم تفريغ السلة') }}
                  className="text-xs px-2 py-1 rounded-lg transition-all hover:bg-red-500/10"
                  style={{ color: '#ef4444' }}>
                  تفريغ
                </button>
              </>
            )}
          </div>
        </div>

        {/* بنود السلة */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
          {cart.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 py-10"
                 style={{ color: 'var(--text-2)' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <p className="text-xs text-center">اضغط على منتج لإضافته<br/>للسلة</p>
            </div>
          ) : (
            cart.items.map(item => (
              <div key={item.product_id} onClick={() => handleCartItemSelect(item.product_id)}
                   style={{ cursor: 'pointer' }}>
                <CartItem item={item}
                  selected={selectedItemId === item.product_id}
                  onQty={(q) => cart.updateQty(item.product_id, q)}
                  onRemove={() => { cart.removeItem(item.product_id); if (selectedItemId === item.product_id) setSelectedItemId(null) }} />
              </div>
            ))
          )}
        </div>

        {/* ══════ لوحة الأرقام + الإجماليات ══════ */}
        <div className="p-3 border-t space-y-2" style={{ borderColor: 'var(--border)' }}>

          {/* إطار لوحة المفاتيح */}
          <div className="p-2.5 rounded-2xl space-y-2 transition-all duration-300"
               style={{ 
                 background: 'var(--bg-card)', 
                 border: '2px solid rgba(244, 63, 94, 0.8)',
                 boxShadow: '0 4px 15px rgba(244, 63, 94, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.05)'
               }}>
            {/* شاشة عرض الـ Numpad */}
            <div className="flex items-center gap-2 rounded-xl px-3 py-2" 
                 style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }}>
              <div className="flex-1 text-left font-mono text-lg font-bold" dir="ltr"
                   style={{ color: numpadValue ? 'var(--text-1)' : 'var(--text-3)', minHeight: '24px' }}>
                {numpadValue || '0'}
              </div>
              <div className="flex gap-1">
                <button onClick={() => { setNumpadTarget('qty'); setNumpadValue('') }}
                  className="px-2 py-0.5 rounded-md text-[10px] font-bold transition-all"
                  style={{ 
                    background: numpadTarget === 'qty' ? 'rgba(16,185,129,0.2)' : 'transparent',
                    color: numpadTarget === 'qty' ? '#34d399' : 'var(--text-3)',
                    border: `1px solid ${numpadTarget === 'qty' ? 'rgba(16,185,129,0.4)' : 'transparent'}`
                  }}>
                  الكمية
                </button>
                <button onClick={() => { setNumpadTarget('discount'); setNumpadValue(''); setSelectedItemId(null) }}
                  className="px-2 py-0.5 rounded-md text-[10px] font-bold transition-all"
                  style={{ 
                    background: numpadTarget === 'discount' ? 'rgba(239,68,68,0.2)' : 'transparent',
                    color: numpadTarget === 'discount' ? '#f87171' : 'var(--text-3)',
                    border: `1px solid ${numpadTarget === 'discount' ? 'rgba(239,68,68,0.4)' : 'transparent'}`
                  }}>
                  الخصم
                </button>
              </div>
            </div>

            {/* شبكة لوحة الأرقام */}
            <div className="grid grid-cols-3 gap-1.5" dir="ltr">
              {[1,2,3,4,5,6,7,8,9].map(n => (
                <button key={n} onClick={() => numpadDigit(String(n))}
                  className="numpad-btn py-3 rounded-xl text-base font-black transition-all active:scale-95"
                  style={{ 
                    background: 'var(--bg-card)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid var(--border)',
                    color: 'var(--text-1)',
                    boxShadow: 'inset 0 1px 0 var(--glass-shine)'
                  }}>
                  {n}
                </button>
              ))}
              <button onClick={numpadClear}
                className="py-3 rounded-xl text-xs font-bold transition-all active:scale-95"
                style={{ 
                  background: 'rgba(239,68,68,0.12)',
                  border: '1px solid rgba(239,68,68,0.25)',
                  color: '#f87171',
                  backdropFilter: 'blur(10px)'
                }}>
                مسح
              </button>
              <button onClick={() => numpadDigit('0')}
                className="numpad-btn py-3 rounded-xl text-base font-black transition-all active:scale-95"
                style={{ 
                  background: 'var(--bg-card)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-1)',
                  boxShadow: 'inset 0 1px 0 var(--glass-shine)'
                }}>
                0
              </button>
              <button onClick={numpadRepeat}
                className="py-3 rounded-xl text-xs font-bold transition-all active:scale-95"
                style={{ 
                  background: 'rgba(138,43,226,0.12)',
                  border: '1px solid rgba(138,43,226,0.3)',
                  color: '#b794f6',
                  backdropFilter: 'blur(10px)'
                }}>
                تكرار
              </button>
            </div>
          </div>

          {/* الإجماليات */}
          <div className="rounded-xl p-3 space-y-2" style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Row label="المجموع" value={fmt(subtotal)} />
            {cart.discount > 0 && <Row label="الخصم" value={`- ${fmt(cart.discount)}`} color="#ef4444" />}
            <div className="border-t pt-2" style={{ borderColor: 'var(--border)' }}>
              <Row label="الصافي" value={fmt(total)} large accent />
            </div>
          </div>

          {/* أزرار الدفع */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => cart.items.length > 0 ? handleSuspend(cart, user, api) : null}
              className="py-3.5 rounded-xl text-sm font-bold transition-all"
              style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', color: '#f59e0b' }}>
              ⏸ تعليق
            </button>
            <button
              disabled={cart.items.length === 0}
              onClick={() => cart.items.length > 0 && setShowPayment(true)}
              className="py-3.5 rounded-xl text-lg font-black text-white transition-all shadow-lg"
              style={{
                background: cart.items.length > 0
                  ? 'linear-gradient(135deg,#10b981,#059669)'
                  : 'var(--bg-surface)',
                boxShadow: cart.items.length > 0 ? '0 4px 20px rgba(16,185,129,0.4)' : 'none',
                border: '1px solid transparent',
                color: cart.items.length > 0 ? 'white' : 'var(--text-2)',
                cursor: cart.items.length > 0 ? 'pointer' : 'not-allowed',
              }}>
              💳 دفع
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showPayment && (
        <PaymentModal
          total={total}
          items={cart.items}
          discount={cart.discount}
          subtotal={subtotal}
          userId={user?.id}
          onClose={() => setShowPayment(false)}
          onSuccess={(invoiceNum) => {
            playSuccessSound()
            setShowPayment(false)
            cart.clear()
            loadProducts()
            toast.success(`✅ تمت عملية البيع — ${invoiceNum}`)
          }}
        />
      )}

      {showSuspended && (
        <SuspendedModal
          onClose={() => setShowSuspended(false)}
          onRestore={(invoice) => {
            cart.restoreFromInvoice(invoice)
            setShowSuspended(false)
            toast.success('تم استعادة الفاتورة')
          }}
        />
      )}

      {showCalculator && (
        <CalculatorModal onClose={() => setShowCalculator(false)} />
      )}
    </div>
  )
}

// ─────────────────────────────────────────
//  Sub-components
// ─────────────────────────────────────────
async function handleSuspend(cart, user, api) {
  const res = await api.invoices.suspend({
    user_id:  user?.id,
    items:    cart.items,
    subtotal: cart.getSubtotal(),
    discount: cart.discount,
    total:    cart.getTotal(),
  })
  if (res.success) {
    cart.clear()
    toast.success('تم تعليق الفاتورة')
  } else {
    toast.error(res.message)
  }
}

function CategoryBtn({ active, onClick, color, children }) {
  return (
    <button onClick={onClick}
      className="flex-shrink-0 px-5 py-2.5 rounded-xl text-sm font-bold transition-all"
      style={{
        background: active ? `${color}25` : 'var(--bg-card)',
        border:     `1px solid ${active ? color : 'var(--border)'}`,
        color:      active ? color : 'var(--text-2)',
        boxShadow:  active ? `0 0 12px ${color}30` : 'none',
      }}>
      {children}
    </button>
  )
}

function ProductCard({ product, highlighted, inCart, onClick }) {
  const [isHovered, setIsHovered] = useState(false)
  const stockColor = product.stock === 0 ? '#ef4444' : product.stock <= 5 ? '#f59e0b' : '#10b981'

  const borderGradient = highlighted 
    ? 'linear-gradient(to right, #10b981 0%, #059669 100%)'
    : (isHovered 
        ? (product.stock === 0 ? 'linear-gradient(to right, #ef4444 0%, #b91c1c 100%)' : 'linear-gradient(to right, #06b6d4 0%, #3b82f6 100%)')
        : 'transparent')

  const bgStyle = highlighted
    ? 'rgba(16, 185, 129, 0.4)' // Green flash
    : (isHovered 
         ? 'var(--cyan-glow)' // Cyan hover
         : 'var(--bg-surface)')

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      disabled={product.stock === 0}
      className={`uiverse-product-card text-right ${product.stock === 0 ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'} transition-all flex flex-col`}
      style={{ '--background': borderGradient, minHeight: '180px' }}
    >
      <div className="uiverse-product-info flex flex-col items-start justify-end text-right w-full h-full" 
           style={{ 
             background: bgStyle,
             border: highlighted || isHovered ? '2px solid transparent' : '2px solid rgba(244, 63, 94, 0.8)',
             boxShadow: highlighted || isHovered ? 'none' : '0 4px 12px rgba(225, 29, 72, 0.25), inset 0 2px 15px rgba(225, 29, 72, 0.15)',
             borderRadius: '10px',
             backdropFilter: 'blur(8px)', 
             transition: 'all 0.2s', 
             padding: '9px' 
           }}>
        
        {/* شارة الكمية في السلة */}
        {inCart && (
          <div className="cart-badge animate-scaleIn" style={{ top: '8px', left: '8px', zIndex: 10 }}>
            {inCart.quantity}
          </div>
        )}

        {/* الصورة أعلى البطاقة */}
        <div className="w-full h-28 rounded-xl overflow-hidden mb-2 relative flex-shrink-0 flex items-center justify-center transition-all" style={{ background: 'var(--bg-base)' }}>
           {product.image ? (
             <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-300 hover:scale-105" />
           ) : (
             <div className="text-3xl opacity-30">🛍️</div>
           )}
        </div>

        <div className="text-xs font-bold leading-tight mb-1 text-right w-full"
             style={{ color: 'var(--text-1)' }} title={product.name}>
          {product.name.length > 22 ? product.name.slice(0, 22) + '…' : product.name}
        </div>

        {product.size && (
          <div className="text-[10px] mb-2" style={{ color: isHovered || highlighted ? 'var(--text-1)' : 'var(--text-3)' }}>{product.size}</div>
        )}

        <div className="flex items-center justify-between mt-auto w-full">
          <div className="text-[10px] px-1.5 py-0.5 rounded-md font-semibold"
               style={{ background: isHovered || highlighted ? 'var(--bg-card)' : `${stockColor}15`, color: isHovered || highlighted ? 'var(--text-1)' : stockColor }}>
            {product.stock === 0 ? 'نفد' : `${product.stock}`}
          </div>
          <div className="text-xs font-black flex items-baseline gap-1" style={{ color: isHovered || highlighted ? 'var(--text-1)' : '#10b981' }}>
             {fmt(product.price)} <span style={{fontSize:'8px', fontWeight:'normal', color: isHovered || highlighted ? 'var(--text-2)' : 'var(--text-3)'}}>دينار</span>
          </div>
        </div>
      </div>
    </button>
  )
}

function CartItem({ item, selected, onQty, onRemove }) {
  return (
    <div className="rounded-xl p-2.5 animate-fadeIn transition-all"
         style={{ 
           background: selected ? 'rgba(138,43,226,0.08)' : 'var(--bg-card)', 
           border: selected ? '1px solid rgba(138,43,226,0.4)' : '1px solid rgba(255,255,255,0.06)',
           boxShadow: selected ? '0 0 12px rgba(138,43,226,0.15)' : 'none'
         }}>
      <div className="flex items-start justify-between gap-1 mb-2">
        <div className="text-xs font-bold leading-tight flex-1" style={{ color: 'var(--text-1)' }}>
          {item.name} <span style={{ color: 'var(--text-2)', fontWeight: 'normal', fontSize: '10px' }}>(متبقي: {item.stock - item.quantity})</span>
        </div>
        <button onClick={onRemove} className="text-xs flex-shrink-0 mt-0.5 hover:text-red-400 transition-colors"
                style={{ color: 'var(--text-2)' }}>✕</button>
      </div>
      <div className="flex items-center justify-between">
        {/* كنترول الكمية */}
        <div className="flex items-center gap-1">
          <button onClick={() => onQty(item.quantity - 1)}
            className="w-6 h-6 rounded-lg flex items-center justify-center text-sm font-bold transition-all hover:bg-red-500/10"
            style={{ background: 'var(--bg-surface)', color: '#ef4444' }}>−</button>
          <span className="w-7 text-center text-xs font-bold" style={{ color: 'var(--text-1)' }}>
            {item.quantity}
          </span>
          <button onClick={() => onQty(item.quantity + 1)}
            className="w-6 h-6 rounded-lg flex items-center justify-center text-sm font-bold transition-all hover:bg-green-500/10"
            style={{ background: 'var(--bg-surface)', color: '#10b981' }}>+</button>
        </div>
        <div className="text-xs font-black" style={{ color: '#34d399' }}>
          {fmt(item.total)} <span style={{ color: 'var(--text-2)', fontWeight: 400 }}>دينار</span>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value, large, accent, color }) {
  return (
    <div className="flex items-center justify-between">
      <span className={`${large ? 'text-sm font-bold' : 'text-xs'}`}
            style={{ color: 'var(--text-2)' }}>{label}</span>
      <span className={`${large ? 'text-base font-black' : 'text-xs font-semibold'}`}
            style={{ color: color || (accent ? '#10b981' : 'var(--text-1)') }}>
        {value} {large && <span style={{ color: 'var(--text-2)', fontSize: '10px', fontWeight: 400 }}>دينار</span>}
      </span>
    </div>
  )
}

