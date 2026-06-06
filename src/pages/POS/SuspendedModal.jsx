import { useState, useEffect } from 'react'

const fmt = (n) => Number(n || 0).toLocaleString('en-US')

export default function SuspendedModal({ onClose, onRestore }) {
  const api = window.api || { invoices: { getSuspended: async () => [] } }
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.invoices.getSuspended().then(d => { setInvoices(d); setLoading(false) })
  }, [])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center"
         style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-lg mx-4 rounded-2xl animate-fadeIn"
           style={{ background: 'var(--bg-card)', border: '1px solid #252840' }}>

        <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <h3 className="font-bold" style={{ color: 'var(--text-1)' }}>⏸ الفواتير المعلقة</h3>
          <button onClick={onClose} style={{ color: 'var(--text-2)' }}>✕</button>
        </div>

        <div className="p-4 max-h-96 overflow-y-auto">
          {loading ? (
            <div className="text-center py-8" style={{ color: 'var(--text-2)' }}>جاري التحميل...</div>
          ) : invoices.length === 0 ? (
            <div className="text-center py-8" style={{ color: 'var(--text-2)' }}>لا توجد فواتير معلقة</div>
          ) : (
            <div className="space-y-2">
              {invoices.map(inv => (
                <div key={inv.id} className="rounded-xl p-4 flex items-center justify-between"
                     style={{ background: 'var(--bg-surface)', border: '1px solid #252840' }}>
                  <div>
                    <div className="font-bold text-sm" style={{ color: 'var(--text-1)' }}>{inv.invoice_number}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-2)' }}>
                      {inv.items?.length || 0} صنف — {fmt(inv.total)} دينار
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-2)' }}>
                      {new Date(inv.created_at).toLocaleString('en-US')}
                    </div>
                  </div>
                  <button onClick={() => onRestore(inv)}
                    className="px-4 py-2 rounded-xl text-xs font-bold transition-all"
                    style={{ background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(99,102,241,0.4)', color: '#34d399' }}>
                    استعادة
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

