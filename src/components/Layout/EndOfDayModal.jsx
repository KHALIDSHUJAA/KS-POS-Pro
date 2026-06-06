import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { useAuthStore } from '../../store/authStore'
import * as XLSX from 'xlsx'

const api = window.api

export default function EndOfDayModal({ onClose }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState(null)
  const user = useAuthStore(s => s.user)

  useEffect(() => {
    async function loadData() {
      const res = await api.reports.getEndOfDay()
      if (res.success) {
        setData(res.data)
      } else {
        setErrorMsg(res.message)
      }
      setLoading(false)
    }
    loadData()
  }, [])

  const handlePrintPDF = () => {
    window.print() // يتم تنسيق الطباعة باستخدام CSS @media print
  }

  const handleExportExcel = () => {
    try {
      const wb = XLSX.utils.book_new()
      
      const summaryData = [
        ['⭐ تقرير إقفال اليوم', data.date],
        ['الكاشير', user?.full_name || 'كل الكاشير'],
        [],
        ['البيان', 'القيمة (دينار)'],
        ['إجمالي المبيعات', data.totalSales],
        ['عدد الفواتير', data.invoiceCount],
        ['الأصناف المباعة', data.itemsSold],
        ['النقد', data.cash],
        ['البطاقة', data.card],
        ['الآجل', data.debt],
        ['المرتجعات', data.returns],
        ['صافي الإيراد', data.netRevenue],
        ['صافي الربح', data.netProfit],
        ['المصروفات', data.expenses],
        ['مدفوعات الموردين', data.supplierPayments],
        ['صافي الربح النهائي', data.finalProfit],
        ['المحصّل فعلياً', data.collectedActually],
        ['تسديد ذمم مقبوضات سابقة', data.customerDebtsCollected],
        ['خالص الدرج (نهاية اليوم)', data.registerCash],
        [],
        ['📋 تفاصيل مبيعات اليوم'],
        ['الوقت', 'اسم العميل', 'إجمالي الفاتورة', 'المبلغ الآجل (المتبقي)']
      ]

      if (data.salesDetails && data.salesDetails.length > 0) {
        data.salesDetails.forEach(sale => {
          summaryData.push([
            sale.sale_time,
            sale.customer_name,
            sale.total,
            sale.remaining
          ])
        })
      } else {
        summaryData.push(['لا توجد مبيعات في هذا اليوم'])
      }

      const ws = XLSX.utils.aoa_to_sheet(summaryData)
      
      if(!ws['!views']) ws['!views'] = []
      ws['!views'].push({ rightToLeft: true })

      XLSX.utils.book_append_sheet(wb, ws, "تقرير الإقفال")
      XLSX.writeFile(wb, `EndOfDay_${data.date.replace(/\//g, '-')}.xlsx`)
    } catch (err) {
      alert("حدث خطأ أثناء التصدير")
      console.error(err)
    }
  }

  if (loading) {
    return (
      <div className="modal-overlay">
        <div className="modal-box p-6 flex flex-col items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mb-4"></div>
          <p>جاري سحب بيانات اليوم...</p>
        </div>
      </div>
    )
  }

  if (errorMsg) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-box p-6 text-center">
          <div className="text-red-500 mb-2">❌ حدث خطأ</div>
          <p className="text-slate-300">{errorMsg}</p>
          <button onClick={onClose} className="mt-4 px-4 py-2 bg-slate-700 rounded-lg">إغلاق</button>
        </div>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="modal-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
         onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box print-modal bg-slate-900 rounded-3xl overflow-hidden w-full max-w-[400px] border border-slate-800 shadow-2xl flex flex-col"
           style={{ maxHeight: '90vh', minWidth: '350px' }}>
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 bg-slate-800/50 border-b border-slate-700">
          <h3 className="font-black text-xl text-emerald-400 flex items-center gap-2">⭐ تقرير إقفال اليوم</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-red-400 transition-colors no-print">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6" id="printable-report">
          
          <div className="flex justify-between bg-emerald-900/20 p-4 rounded-xl border border-emerald-900/50">
            <div>
              <div className="text-xs text-slate-400 mb-1">تاريخ الإقفال</div>
              <div className="font-bold text-white text-sm" dir="ltr">{format(new Date(), 'yyyy-MM-dd')}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-400 mb-1">وقت الإقفال</div>
              <div className="font-bold text-emerald-400 text-sm" dir="ltr">{format(new Date(), 'hh:mm a')}</div>
            </div>
            <div className="text-left">
              <div className="text-xs text-slate-400 mb-1">بواسطة (الكاشير)</div>
              <div className="font-bold text-white text-sm">{user?.full_name || 'غير معروف'}</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/50 text-center">
              <div className="text-xs text-slate-400 mb-1">إجمالي المبيعات</div>
              <div className="font-black text-lg text-emerald-400">{data.totalSales?.toLocaleString('en-US')}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/50 text-center">
              <div className="text-xs text-slate-400 mb-1">عدد الفواتير</div>
              <div className="font-black text-lg text-white">{data.invoiceCount}</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/50 text-center">
              <div className="text-xs text-slate-400 mb-1">الأصناف المباعة</div>
              <div className="font-black text-lg text-white">{data.itemsSold}</div>
            </div>
          </div>

          <div className="space-y-2">
            {[
              { label: 'النقد', icon: '💵', val: data.cash, color: 'text-emerald-400' },
              { label: 'البطاقة', icon: '💳', val: data.card, color: 'text-blue-400' },
              { label: 'الآجل', icon: '📝', val: data.debt, color: 'text-amber-400' },
              { label: 'المرتجعات', icon: '↩️', val: data.returns, color: 'text-red-400' },
            ].map((row, i) => (
              <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-slate-800/30 border border-slate-700/30">
                <span className="text-sm font-bold text-slate-300">{row.icon} {row.label}</span>
                <span className={`font-black ${row.color}`}>{row.val?.toLocaleString('en-US')} دينار</span>
              </div>
            ))}
          </div>

          <div className="h-px bg-slate-700/50 w-full my-2"></div>

          <div className="space-y-2">
            {[
              { label: 'صافي الإيراد', icon: '💰', val: data.netRevenue, color: 'text-white' },
              { label: 'صافي الربح', icon: '📈', val: data.netProfit, color: 'text-emerald-400' },
              { label: 'المصروفات', icon: '🧾', val: data.expenses, color: 'text-red-400' },
              { label: 'مدفوعات الموردين', icon: '🏭', val: data.supplierPayments, color: 'text-amber-400' },
            ].map((row, i) => (
              <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-slate-800/30 border border-slate-700/30">
                <span className="text-sm font-bold text-slate-300">{row.icon} {row.label}</span>
                <span className={`font-black ${row.color}`}>{row.val?.toLocaleString('en-US')} دينار</span>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center p-4 rounded-xl bg-emerald-900/30 border border-emerald-500/30">
            <span className="text-base font-black text-white">✅ صافي الربح النهائي</span>
            <span className="text-xl font-black text-emerald-400">{data.finalProfit?.toLocaleString('en-US')} دينار</span>
          </div>

          <div className="h-px bg-slate-700/50 w-full my-4"></div>

          <div className="grid grid-cols-2 gap-3 mb-2">
             <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
              <div className="text-xs text-slate-400 mb-1">✅ المحصّل فعلياً (مبيعات اليوم)</div>
              <div className="font-bold text-white text-base">{data.collectedActually?.toLocaleString('en-US')}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
              <div className="text-xs text-slate-400 mb-1">💵 تسديد ذمم (مقبوضات سابقة)</div>
              <div className="font-bold text-emerald-400 text-base">{data.customerDebtsCollected?.toLocaleString('en-US')}</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/50">
              <div className="text-xs text-slate-400 mb-1">⏳ المتبقي (ذمم اليوم)</div>
              <div className="font-bold text-amber-400 text-base">{data.debt?.toLocaleString('en-US')}</div>
            </div>
             <div className="p-3 rounded-xl bg-emerald-900/40 border border-emerald-500/40">
              <div className="text-xs text-emerald-200 mb-1">🧾 خالص الدرج (نهاية اليوم)</div>
              <div className="font-black text-emerald-400 text-lg">{data.registerCash?.toLocaleString('en-US')}</div>
            </div>
          </div>

          <div className="h-px bg-slate-700/50 w-full my-4"></div>
          
          <h4 className="font-bold text-white mb-2 text-lg">📋 تفاصيل مبيعات اليوم</h4>
          <div className="space-y-2">
            {data.salesDetails && data.salesDetails.length > 0 ? (
              data.salesDetails.map((sale, i) => (
                <div key={i} className="p-3 bg-slate-800/50 border border-slate-700/50 rounded-lg flex justify-between items-center text-sm">
                  <div>
                    <div className="font-bold text-white">{sale.customer_name}</div>
                    <div className="text-xs text-slate-400" dir="ltr">{sale.sale_time}</div>
                  </div>
                  <div className="text-left flex gap-4">
                    <div>
                      <div className="text-xs text-slate-400 mb-1">الإجمالي</div>
                      <div className="font-bold text-emerald-400">{sale.total?.toLocaleString('en-US')}</div>
                    </div>
                    <div>
                      <div className="text-xs text-amber-400 mb-1">الآجل (متبقي)</div>
                      <div className="font-bold text-amber-400">{sale.remaining?.toLocaleString('en-US')}</div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-slate-400 text-sm py-4">لا توجد مبيعات في هذا اليوم</div>
            )}
          </div>

        </div>

        {/* Footer actions */}
        <div className="flex gap-4 p-5 bg-slate-800/80 border-t border-slate-700 no-print">
          <button onClick={handleExportExcel} className="flex-1 py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all hover:opacity-90"
                  style={{ background: '#107c41', color: 'white' }}>
            📗 Excel
          </button>
          <button onClick={handlePrintPDF} className="flex-1 py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all hover:opacity-90"
                  style={{ background: '#ef4444', color: 'white' }}>
            📄 PDF (طباعة)
          </button>
        </div>

      </div>
    </div>
  )
}

