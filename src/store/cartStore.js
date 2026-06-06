import { create } from 'zustand'

export const useCartStore = create((set, get) => ({
  items: [],
  discount: 0,
  customer: null,
  paymentMethod: 'cash',
  history: [[]],
  historyIndex: 0,

  _saveState: (newItems) => {
    const { history, historyIndex } = get()
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(newItems)
    if (newHistory.length > 50) newHistory.shift()
    set({ items: newItems, history: newHistory, historyIndex: newHistory.length - 1 })
  },

  undo: () => {
    const { history, historyIndex } = get()
    if (historyIndex > 0) {
      set({ items: history[historyIndex - 1], historyIndex: historyIndex - 1 })
    }
  },

  redo: () => {
    const { history, historyIndex } = get()
    if (historyIndex < history.length - 1) {
      set({ items: history[historyIndex + 1], historyIndex: historyIndex + 1 })
    }
  },

  // إضافة منتج
  addItem: (product) => {
    const items = get().items
    const existing = items.find(i => i.product_id === product.id)
    
    if (existing) {
      if (existing.quantity >= product.stock) {
        // Will be handled by the UI toast, or we can just ignore
        return false // Return false to indicate failure
      }
      const newItems = items.map(i =>
        i.product_id === product.id
          ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.price }
          : i
      )
      get()._saveState(newItems)
    } else {
      if (product.stock <= 0) return false
      
      const newItems = [...items, {
        product_id: product.id,
        name:       product.name,
        barcode:    product.barcode,
        price:      product.price,
        cost:       product.cost || 0,
        quantity:   1,
        discount:   0,
        total:      product.price,
        stock:      product.stock,
      }]
      get()._saveState(newItems)
    }
    return true
  },

  // تعديل الكمية
  updateQty: (productId, qty) => {
    if (qty <= 0) {
      get().removeItem(productId)
      return
    }
    const item = get().items.find(i => i.product_id === productId)
    if (item && qty > item.stock) {
      return false // Cannot exceed stock
    }
    
    const newItems = get().items.map(i =>
      i.product_id === productId
        ? { ...i, quantity: qty, total: qty * i.price }
        : i
    )
    get()._saveState(newItems)
    return true
  },

  // حذف منتج
  removeItem: (productId) => {
    const newItems = get().items.filter(i => i.product_id !== productId)
    get()._saveState(newItems)
  },

  // تعيين الخصم
  setDiscount: (discount) => set({ discount: parseFloat(discount) || 0 }),

  // تعيين العميل
  setCustomer: (customer) => set({ customer }),

  // تعيين طريقة الدفع
  setPaymentMethod: (method) => set({ paymentMethod: method }),

  // إجماليات
  getSubtotal: () => get().items.reduce((s, i) => s + i.total, 0),
  getTotal:    () => {
    const sub = get().items.reduce((s, i) => s + i.total, 0)
    return Math.max(0, sub - get().discount)
  },

  // تفريغ السلة
  clear: () => {
    set({ items: [], discount: 0, customer: null, paymentMethod: 'cash', history: [[]], historyIndex: 0 })
  },

  // استعادة فاتورة معلقة
  restoreFromInvoice: (invoice) => set({
    items: invoice.items.map(i => ({
      product_id: i.product_id,
      name:       i.product_name,
      price:      i.price,
      cost:       i.cost || 0,
      quantity:   i.quantity,
      discount:   i.discount || 0,
      total:      i.total,
    })),
    discount: invoice.discount || 0,
  }),
  // Initialize history with restored items if using restore
  _afterRestore: () => set(state => ({ history: [state.items], historyIndex: 0 }))
}))
