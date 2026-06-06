import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { useAuthStore } from '../../store/authStore'

const api = window.api

const Icon = {
  gear:    <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" stroke="currentColor" strokeWidth="1.8"/></svg>,
  save:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" stroke="currentColor" strokeWidth="2"/><polyline points="17 21 17 13 7 13 7 21" stroke="currentColor" strokeWidth="2"/><polyline points="7 3 7 8 15 8" stroke="currentColor" strokeWidth="2"/></svg>,
  user:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" stroke="currentColor" strokeWidth="2"/></svg>,
  lock:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><rect x="3" y="11" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="2"/><path d="M7 11V7a5 5 0 0110 0v4" stroke="currentColor" strokeWidth="2"/></svg>,
  backup:  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><polyline points="20 9 20 4 15 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M4 15l2 2 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M20 4L9 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><path d="M20 20H4a2 2 0 01-2-2V6a2 2 0 012-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  store:   <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" stroke="currentColor" strokeWidth="2"/><polyline points="9 22 9 12 15 12 15 22" stroke="currentColor" strokeWidth="2"/></svg>,
  plus:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>,
  trash:   <svg width="13" height="13" viewBox="0 0 24 24" fill="none"><polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="2"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2" stroke="currentColor" strokeWidth="2"/></svg>,
  warn:    <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" stroke="currentColor" strokeWidth="2"/><line x1="12" y1="9" x2="12" y2="13" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="17" x2="12.01" y2="17" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>,
  key:     <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="7.5" cy="15.5" r="5.5" stroke="currentColor" strokeWidth="2"/><path d="M21 2L11 12M15 6l3.5 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  users2:  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="currentColor" strokeWidth="2"/></svg>,
}

function SectionCard({ title, icon, children }) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-4 border-b" style={{ borderColor: 'rgba(99,102,241,0.15)' }}>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.3)', color: '#34d399' }}>
          {icon}
        </div>
        <h3 className="font-black text-sm" style={{ color: 'var(--text-1)' }}>{title}</h3>
      </div>
      <div className="p-5">{children}</div>
    </div>
  )
}

function Field({ label, children, hint }) {
  return (
    <div>
      <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-2)' }}>{label}</label>
      {children}
      {hint && <p className="text-xs mt-1" style={{ color: 'var(--text-2)' }}>{hint}</p>}
    </div>
  )
}

export default function Settings() {
  const { user: currentUser }     = useAuthStore()
  const [settings, setSettings]   = useState({})
  const [users, setUsers]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [savingStore, setSavingStore] = useState(false)
  const [tab, setTab]             = useState('store') // store | users | password | backup | danger
  const [newUser, setNewUser]     = useState({ username: '', full_name: '', password: '', role: 'cashier', permissions: ['pos'] })
  const [addingUser, setAddingUser] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [savingUser, setSavingUser]   = useState(false)
  const [pwForm, setPwForm]       = useState({ current: '', newPwd: '', confirm: '' })
  const [savingPw, setSavingPw]   = useState(false)
  const [secForm, setSecForm]     = useState({ currentPwd: '', question: 'ما هو اسم أول مدرسة التحقت بها؟', answer: '' })
  const [savingSec, setSavingSec] = useState(false)
  const [resetCode, setResetCode] = useState('')
  const [resetting, setResetting] = useState(false)

  const availablePermissions = [
    { id: 'pos',       label: 'البيع' },
    { id: 'products',  label: 'المنتجات' },
    { id: 'customers', label: 'العملاء' },
    { id: 'reports',   label: 'التقارير' },
    { id: 'sales',     label: 'المبيعات' },
    { id: 'settings',  label: 'الإعدادات' },
  ];

  const handleTogglePermission = (permId) => {
    setNewUser(u => {
      const perms = u.permissions || []
      if (perms.includes(permId)) {
        return { ...u, permissions: perms.filter(p => p !== permId) }
      } else {
        return { ...u, permissions: [...perms, permId] }
      }
    })
  }

  useEffect(() => {
    (async () => {
      const [s, u] = await Promise.all([api.settings.get(), api.users?.getAll?.() || Promise.resolve([])])
      setSettings(s || {})
      setUsers(u || [])
      setLoading(false)
    })()
  }, [])

  const upd = (k, v) => setSettings(s => ({ ...s, [k]: v }))

  const handleLogoUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (evt) => {
      upd('store_logo', evt.target.result)
    }
    reader.readAsDataURL(file)
  }

  const saveStore = async () => {
    setSavingStore(true)
    try {
      const res = await api.settings.update(settings)
      if (res.success) {
        toast.success('تم حفظ الإعدادات. سيتم إعادة تهيئة التطبيق لتطبيق التغييرات...')
        setTimeout(() => window.location.reload(), 1500)
      } else {
        toast.error('خطأ في الحفظ')
      }
    } finally { setSavingStore(false) }
  }

  const savePassword = async () => {
    if (!pwForm.current || !pwForm.newPwd) return toast.error('أدخل كلمة المرور الحالية والجديدة')
    if (pwForm.newPwd !== pwForm.confirm) return toast.error('كلمتا المرور غير متطابقتين')
    if (pwForm.newPwd.length < 4) return toast.error('كلمة المرور أقل من 4 أحرف')
    setSavingPw(true)
    try {
      const res = await api.auth.changePassword({ userId: currentUser?.id, oldPassword: pwForm.current, newPassword: pwForm.newPwd })
      if (res.success) { toast.success('تم تغيير كلمة المرور'); setPwForm({ current: '', newPwd: '', confirm: '' }) }
      else toast.error(res.message || 'كلمة المرور الحالية خاطئة')
    } finally { setSavingPw(false) }
  }

  const saveSecurityQuestion = async () => {
    if (!secForm.currentPwd || !secForm.question || !secForm.answer) return toast.error('أكمل جميع الحقول')
    setSavingSec(true)
    try {
      const res = await api.auth.changeSecurityQuestion({ 
        userId: currentUser?.id, 
        password: secForm.currentPwd, 
        newQuestion: secForm.question, 
        newAnswer: secForm.answer 
      })
      if (res.success) {
        toast.success('تم تغيير سؤال الأمان بنجاح')
        setSecForm({ currentPwd: '', question: 'ما هو اسم أول مدرسة التحقت بها؟', answer: '' })
      } else {
        toast.error(res.message || 'كلمة المرور الحالية خاطئة')
      }
    } finally { setSavingSec(false) }
  }

  const handleAddUser = async () => {
    if (!newUser.username || !newUser.password || !newUser.full_name) return toast.error('أكمل جميع الحقول')
    setAddingUser(true)
    try {
      const res = await api.users?.create?.(newUser)
      if (res?.success) {
        toast.success('تم إضافة المستخدم')
        setNewUser({ username: '', full_name: '', password: '', role: 'cashier', permissions: ['pos'] })
        const u = await api.users?.getAll?.()
        setUsers(u || [])
      } else toast.error(res?.message || 'خطأ')
    } finally { setAddingUser(false) }
  }

  const handleDeleteUser = async (u) => {
    if (u.role === 'admin') return toast.error('لا يمكن حذف المدير')
    if (!window.confirm(`حذف المستخدم "${u.full_name}"؟`)) return
    const res = await api.users?.delete?.(u.id)
    if (res?.success) {
      toast.success('تم الحذف')
      const u2 = await api.users?.getAll?.()
      setUsers(u2 || [])
    } else {
      toast.error(res?.message || 'فشل الحذف')
    }
  }

  const handleUpdateEditingUser = async () => {
    if (!editingUser.full_name || !editingUser.username) return toast.error('أكمل الحقول الأساسية')
    setSavingUser(true)
    try {
      const res = await api.users.update({
        ...editingUser,
        permissions: typeof editingUser.permissions === 'string' ? JSON.parse(editingUser.permissions) : editingUser.permissions
      })
      if (res.success) {
        toast.success('تم التحديث')
        setEditingUser(null)
        const u = await api.users.getAll()
        setUsers(u || [])
      } else {
        toast.error(res.message || 'خطأ في التحديث')
      }
    } finally { setSavingUser(false) }
  }

  const handleEditChange = (k, v) => setEditingUser(u => ({ ...u, [k]: v }))

  const handleBackup = async () => {
    const res = await api.backup.create()
    res.success ? toast.success('تم إنشاء النسخة الاحتياطية') : toast.error(res.message)
  }

  const handleRestore = async () => {
    const res = await api.backup.restore()
    if (res.success) toast.success(res.message)
    else if (res.message !== 'تم الإلغاء') toast.error(res.message)
  }

  const handleReset = async () => {
    if (resetCode !== 'RESET') return toast.error('اكتب RESET للتأكيد')
    if (!window.confirm('⛔ سيتم حذف جميع الفواتير والمبيعات! هل أنت متأكد؟')) return
    setResetting(true)
    try {
      const res = await api.settings.reset('RESET')
      res.success ? toast.success('تم إعادة ضبط البيانات') : toast.error(res.message)
      setResetCode('')
    } finally { setResetting(false) }
  }

  const tabs = [
    ['store',    Icon.store,   'إعدادات المتجر'],
    ['users',    Icon.users2,  'المستخدمون'],
    ['password', Icon.key,     'كلمة المرور'],
    ['backup',   Icon.backup,  'النسخ الاحتياطي'],
    ['advanced', <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>, 'خصائص متقدمة'],
    ['danger',   Icon.warn,    'منطقة الخطر'],
    ['about',    Icon.gear,    'عن المطور'],
  ]

  if (loading) return (
    <div className="flex items-center justify-center h-full" style={{ color: 'var(--text-2)' }}>
      <div style={{ textAlign: 'center' }}>
        <div className="skeleton w-16 h-16 rounded-full mx-auto mb-3" />
        <div>جاري التحميل...</div>
      </div>
    </div>
  )

  return (
    <div className="flex h-full" style={{ background: 'transparent' }}>

      {/* ─── Sidebar Tabs ─── */}
      <div className="flex-shrink-0 py-5 px-3 border-l" style={{ width: 200, borderColor: 'rgba(255,255,255,0.06)', background: 'rgba(10,10,30,0.4)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' }}>
        <div className="mb-4 px-2">
          <h1 className="section-title flex items-center gap-2 text-base">
            {Icon.gear} الإعدادات
          </h1>
        </div>
        <nav className="space-y-1">
          {tabs.map(([key, icon, label]) => (
            <button key={key} onClick={() => setTab(key)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all"
              style={tab === key
                ? { background: 'linear-gradient(135deg,rgba(99,102,241,0.25),rgba(129,140,248,0.15))', color: '#34d399', border: '1px solid rgba(99,102,241,0.3)' }
                : { color: 'var(--text-2)', border: '1px solid transparent' }}>
              <span style={{ color: tab === key ? '#34d399' : 'var(--text-2)' }}>{icon}</span>
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* ─── Content ─── */}
      <div className="flex-1 overflow-y-auto p-6">

        {/* ── إعدادات المتجر ── */}
        {tab === 'store' && (
          <div className="space-y-5 max-w-2xl">
            <SectionCard title="معلومات المتجر" icon={Icon.store}>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 flex items-center gap-4 mb-2">
                  <div className="w-20 h-20 rounded-xl overflow-hidden flex items-center justify-center bg-black/20 border" style={{ borderColor: 'var(--border)' }}>
                    {settings.store_logo ? (
                      <img src={settings.store_logo} alt="Store Logo" className="w-full h-full object-contain" />
                    ) : (
                      <span className="text-xl opacity-50">🖼️</span>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-2)' }}>شعار المتجر</label>
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="text-xs" style={{ color: 'var(--text-2)' }} />
                    <p className="text-[10px] mt-1 opacity-70" style={{ color: 'var(--text-2)' }}>يُفضل صورة مربعة بخلفية شفافة</p>
                  </div>
                </div>
                <Field label="اسم المتجر">
                  <input className="input-neon" value={settings.store_name || ''} onChange={e => upd('store_name', e.target.value)} />
                </Field>
                <Field label="رقم الهاتف">
                  <input className="input-neon" value={settings.store_phone || ''} onChange={e => upd('store_phone', e.target.value)} dir="ltr" />
                </Field>
                <div className="col-span-2">
                  <Field label="العنوان">
                    <input className="input-neon" value={settings.store_address || ''} onChange={e => upd('store_address', e.target.value)} />
                  </Field>
                </div>
                <Field label="العملة">
                  <select className="input-neon" value={settings.currency || 'IQD'} onChange={e => upd('currency', e.target.value)}>
                    <option value="IQD">دينار عراقي (IQD)</option>
                    <option value="USD">دولار أمريكي (USD)</option>
                    <option value="SAR">ريال سعودي (SAR)</option>
                  </select>
                </Field>
                <Field label="رمز العملة">
                  <input className="input-neon" value={settings.currency_symbol || 'دينار'} onChange={e => upd('currency_symbol', e.target.value)} />
                </Field>
                <Field label="نسبة الضريبة %">
                  <input className="input-neon" type="number" value={settings.tax_rate || '0'} onChange={e => upd('tax_rate', e.target.value)} />
                </Field>
              </div>
            </SectionCard>

            <SectionCard title="إعدادات الطباعة" icon={Icon.save}>
              <Field label="نص ذيل الفاتورة">
                <textarea className="input-neon resize-none" rows={3}
                  value={settings.invoice_footer || ''}
                  onChange={e => upd('invoice_footer', e.target.value)} />
              </Field>
            </SectionCard>

            <button onClick={saveStore} disabled={savingStore}
              className="btn-neon w-full py-3 text-sm"
              style={{ background: 'linear-gradient(135deg,#10b981,#34d399)', border: 'none', color: '#fff' }}>
              {savingStore ? '⏳ جاري الحفظ...' : <>{Icon.save} حفظ الإعدادات</>}
            </button>
          </div>
        )}

        {/* ── المستخدمون ── */}
        {tab === 'users' && (
          <div className="space-y-5 max-w-2xl">
            <SectionCard title="إضافة مستخدم جديد" icon={Icon.user}>
              <div className="grid grid-cols-2 gap-4">
                <Field label="الاسم الكامل">
                  <input className="input-neon" value={newUser.full_name} onChange={e => setNewUser(u => ({ ...u, full_name: e.target.value }))} placeholder="محمد أحمد" />
                </Field>
                <Field label="اسم المستخدم">
                  <input className="input-neon" value={newUser.username} onChange={e => setNewUser(u => ({ ...u, username: e.target.value }))} placeholder="cashier1" dir="ltr" />
                </Field>
                <Field label="كلمة المرور">
                  <input className="input-neon" type="password" value={newUser.password} onChange={e => setNewUser(u => ({ ...u, password: e.target.value }))} dir="ltr" />
                </Field>
                <Field label="الدور">
                  <select className="input-neon" value={newUser.role} onChange={e => setNewUser(u => ({ ...u, role: e.target.value }))}>
                    <option value="cashier">كاشير</option>
                    <option value="admin">مدير</option>
                  </select>
                </Field>
                {newUser.role === 'cashier' && (
                  <div className="col-span-2 mt-2">
                    <label className="block text-xs font-bold mb-2 cursor-default" style={{ color: 'var(--text-1)' }}>الصلاحيات المخصصة (للكاشير فقط):</label>
                    <div className="grid grid-cols-3 gap-3">
                      {availablePermissions.map(perm => (
                        <label key={perm.id} className="flex items-center gap-2 cursor-pointer transition-opacity hover:opacity-80">
                          <input type="checkbox" 
                            checked={(newUser.permissions || []).includes(perm.id)} 
                            onChange={() => handleTogglePermission(perm.id)} 
                            className="w-4 h-4 accent-emerald-500 rounded" />
                          <span className="text-xs" style={{ color: 'var(--text-2)' }}>{perm.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <button onClick={handleAddUser} disabled={addingUser}
                className="btn-neon mt-4 w-full py-2.5"
                style={{ background: 'linear-gradient(135deg,#10b981,#34d399)', border: 'none', color: '#fff' }}>
                {addingUser ? '...' : <>{Icon.plus} إضافة مستخدم</>}
              </button>
            </SectionCard>

            <SectionCard title="المستخدمون الحاليون" icon={Icon.users2}>
              <div className="space-y-2">
                {users.map(u => (
                  <div key={u.id} className="flex items-center justify-between p-3 rounded-xl"
                    style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.1)' }}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm"
                        style={{ background: 'rgba(99,102,241,0.2)', color: '#34d399' }}>
                        {u.full_name?.[0] || 'م'}
                      </div>
                      <div>
                        <div className="font-bold text-sm" style={{ color: 'var(--text-1)' }}>{u.full_name}</div>
                        <div className="text-xs" style={{ color: 'var(--text-2)' }}>@{u.username}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`badge ${u.role === 'admin' ? 'badge-amber' : 'badge-emerald'}`}>
                        {u.role === 'admin' ? '👑 مدير' : '💼 كاشير'}
                      </span>
                      {u.role !== 'admin' && (
                        <div className="flex gap-1">
                          <button onClick={() => setEditingUser({ ...u, permissions: typeof u.permissions==='string' ? JSON.parse(u.permissions||'[]') : u.permissions, password: '' })}
                            className="btn-neon py-1.5 px-2.5 text-xs"
                            style={{ background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.25)', color: '#34d399' }}>
                            ✏️
                          </button>
                          <button onClick={() => handleDeleteUser(u)}
                            className="btn-neon py-1.5 px-2.5 text-xs"
                            style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}>
                            {Icon.trash}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {users.length === 0 && <div style={{ color: 'var(--text-2)', textAlign: 'center', padding: 20 }}>لا يوجد مستخدمون</div>}
              </div>
            </SectionCard>

            {editingUser && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
                <div className="w-full max-w-md p-6 rounded-2xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                  <h3 className="text-lg font-bold mb-4" style={{ color: 'var(--text-1)' }}>تعديل بيانات المستخدم</h3>
                  <div className="space-y-4">
                    <Field label="الاسم الكامل">
                      <input className="input-neon" value={editingUser.full_name || ''} onChange={e => handleEditChange('full_name', e.target.value)} />
                    </Field>
                    <Field label="اسم المستخدم">
                      <input className="input-neon" value={editingUser.username || ''} onChange={e => handleEditChange('username', e.target.value)} dir="ltr" />
                    </Field>
                    <Field label="كلمة المرور (اختياري لتغييرها)">
                      <input className="input-neon" type="password" value={editingUser.password || ''} onChange={e => handleEditChange('password', e.target.value)} dir="ltr" placeholder="اتركه فارغاً لتبقيه كما هو..." />
                    </Field>
                    <Field label="الدور">
                      <select className="input-neon" value={editingUser.role} onChange={e => handleEditChange('role', e.target.value)}>
                        <option value="cashier">كاشير</option>
                        <option value="admin">مدير</option>
                      </select>
                    </Field>
                    {editingUser.role === 'cashier' && (
                      <div>
                        <label className="block text-xs font-bold mb-2 cursor-default" style={{ color: 'var(--text-1)' }}>الصلاحيات:</label>
                        <div className="grid grid-cols-3 gap-3">
                          {availablePermissions.map(perm => (
                            <label key={perm.id} className="flex items-center gap-2 cursor-pointer p-1">
                              <input type="checkbox" 
                                checked={(editingUser.permissions || []).includes(perm.id)} 
                                onChange={() => {
                                  const p = editingUser.permissions || [];
                                  handleEditChange('permissions', p.includes(perm.id) ? p.filter(x => x !== perm.id) : [...p, perm.id])
                                }} 
                                className="w-4 h-4 accent-emerald-500 rounded" />
                              <span className="text-xs" style={{ color: 'var(--text-2)' }}>{perm.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button onClick={handleUpdateEditingUser} disabled={savingUser} className="flex-1 py-2.5 rounded-xl font-bold text-white transition-opacity" style={{ background: '#10b981' }}>
                      {savingUser ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                    </button>
                    <button onClick={() => setEditingUser(null)} className="flex-1 py-2.5 rounded-xl font-bold transition-opacity" style={{ background: 'var(--bg-surface)', color: 'var(--text-2)', border: '1px solid var(--border)' }}>
                      إلغاء
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── كلمة المرور ── */}
        {tab === 'password' && (
          <div className="max-w-md">
            <SectionCard title="تغيير كلمة المرور" icon={Icon.lock}>
              <div className="space-y-4">
                <Field label="كلمة المرور الحالية">
                  <input className="input-neon" type="password" value={pwForm.current}
                    onChange={e => setPwForm(f => ({ ...f, current: e.target.value }))} dir="ltr" />
                </Field>
                <Field label="كلمة المرور الجديدة">
                  <input className="input-neon" type="password" value={pwForm.newPwd}
                    onChange={e => setPwForm(f => ({ ...f, newPwd: e.target.value }))} dir="ltr" />
                </Field>
                <Field label="تأكيد كلمة المرور">
                  <input className="input-neon" type="password" value={pwForm.confirm}
                    onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))} dir="ltr" />
                </Field>
                {pwForm.newPwd && pwForm.confirm && (
                  <div className="text-xs px-3 py-2 rounded-lg" style={{
                    background: pwForm.newPwd === pwForm.confirm ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
                    border: `1px solid ${pwForm.newPwd === pwForm.confirm ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
                    color: pwForm.newPwd === pwForm.confirm ? '#34d399' : '#f87171',
                  }}>
                    {pwForm.newPwd === pwForm.confirm ? '✓ كلمتا المرور متطابقتان' : '✗ كلمتا المرور غير متطابقتين'}
                  </div>
                )}
                <button onClick={savePassword} disabled={savingPw}
                  className="btn-neon w-full py-3"
                  style={{ background: 'linear-gradient(135deg,#10b981,#34d399)', border: 'none', color: '#fff' }}>
                  {savingPw ? '...' : <>{Icon.lock} تغيير كلمة المرور</>}
                </button>
              </div>
            </SectionCard>

            <div className="mt-5">
              <SectionCard title="سؤال الأمان (لاستعادة الحساب)" icon={Icon.lock}>
                <div className="space-y-4">
                  <Field label="كلمة المرور الحالية (للتأكيد)">
                    <input className="input-neon" type="password" value={secForm.currentPwd}
                      onChange={e => setSecForm(f => ({ ...f, currentPwd: e.target.value }))} dir="ltr" />
                  </Field>
                  <Field label="اختر سؤال أمان جديد">
                    <select className="input-neon" value={secForm.question}
                      onChange={e => setSecForm(f => ({ ...f, question: e.target.value }))}>
                      <option value="ما هو اسم أول مدرسة التحقت بها؟">ما هو اسم أول مدرسة التحقت بها؟</option>
                      <option value="ما هو لونك المفضل؟">ما هو لونك المفضل؟</option>
                      <option value="ما هو اسم صديق طفولتك المُفضل؟">ما هو اسم صديق طفولتك المُفضل؟</option>
                      <option value="ما هي مدينتك المفضلة؟">ما هي مدينتك المفضلة؟</option>
                    </select>
                  </Field>
                  <Field label="إجابة سؤال الأمان">
                    <input className="input-neon" type="text" value={secForm.answer}
                      onChange={e => setSecForm(f => ({ ...f, answer: e.target.value }))} />
                  </Field>
                  
                  <button onClick={saveSecurityQuestion} disabled={savingSec}
                    className="btn-neon w-full py-3"
                    style={{ background: 'linear-gradient(135deg,#6366f1,#818cf8)', border: 'none', color: '#fff' }}>
                    {savingSec ? '...' : <>{Icon.save} حفظ سؤال الأمان</>}
                  </button>
                </div>
              </SectionCard>
            </div>
          </div>
        )}

        {/* ── النسخ الاحتياطي ── */}
        {tab === 'backup' && (
          <div className="max-w-lg space-y-4">
            <SectionCard title="النسخ الاحتياطي" icon={Icon.backup}>
              <div className="space-y-3">
                <div className="rounded-xl p-4" style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)' }}>
                  <div className="font-bold mb-1" style={{ color: 'var(--text-1)' }}>📤 إنشاء نسخة احتياطية</div>
                  <div className="text-sm mb-3" style={{ color: 'var(--text-2)' }}>احفظ نسخة من قاعدة البيانات على جهازك</div>
                  <button onClick={handleBackup} className="btn-neon w-full py-2.5"
                    style={{ background: 'rgba(99,102,241,0.15)', borderColor: 'rgba(99,102,241,0.4)', color: '#34d399' }}>
                    {Icon.backup} إنشاء نسخة احتياطية
                  </button>
                </div>
                <div className="rounded-xl p-4" style={{ background: 'rgba(34,211,238,0.06)', border: '1px solid rgba(34,211,238,0.15)' }}>
                  <div className="font-bold mb-1" style={{ color: 'var(--text-1)' }}>📥 استعادة نسخة احتياطية</div>
                  <div className="text-sm mb-3" style={{ color: 'var(--text-2)' }}>استعد بيانات من نسخة سابقة</div>
                  <button onClick={handleRestore} className="btn-neon w-full py-2.5"
                    style={{ background: 'rgba(34,211,238,0.1)', borderColor: 'rgba(34,211,238,0.3)', color: '#22d3ee' }}>
                    📂 استعادة من ملف
                  </button>
                </div>
              </div>
            </SectionCard>
          </div>
        )}

        {/* ── منطقة الخطر ── */}
        {tab === 'danger' && (
          <div className="max-w-lg">
            <div className="rounded-2xl p-5" style={{ background: 'rgba(239,68,68,0.06)', border: '2px solid rgba(239,68,68,0.25)' }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444' }}>
                  {Icon.warn}
                </div>
                <div>
                  <div className="font-black text-sm" style={{ color: '#f87171' }}>⛔ منطقة الخطر</div>
                  <div className="text-xs" style={{ color: 'var(--text-2)' }}>هذه العمليات لا يمكن التراجع عنها</div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="rounded-xl p-4" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <div className="font-bold text-sm mb-1" style={{ color: '#fca5a5' }}>إعادة ضبط بيانات المبيعات</div>
                  <div className="text-xs mb-3" style={{ color: 'var(--text-2)' }}>
                    سيتم حذف جميع الفواتير والمدفوعات والمصاريف وإعادة المخزون لـ 0. البيانات الأساسية (منتجات، عملاء) ستبقى.
                  </div>
                  <Field label="اكتب RESET للتأكيد">
                    <input className="input-neon" value={resetCode} onChange={e => setResetCode(e.target.value)}
                      dir="ltr" placeholder="RESET"
                      style={{ borderColor: resetCode === 'RESET' ? 'rgba(239,68,68,0.5)' : undefined }} />
                  </Field>
                  <button onClick={handleReset} disabled={resetting || resetCode !== 'RESET'}
                    className="btn-neon w-full py-2.5 mt-3"
                    style={{
                      background: resetCode === 'RESET' ? 'rgba(239,68,68,0.2)' : 'rgba(239,68,68,0.06)',
                      borderColor: 'rgba(239,68,68,0.4)', color: '#f87171',
                      opacity: resetCode !== 'RESET' ? 0.5 : 1,
                      cursor: resetCode !== 'RESET' ? 'not-allowed' : 'pointer',
                    }}>
                    {resetting ? '⏳ جاري الإعادة...' : '🗑️ إعادة الضبط النهائية'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'advanced' && (
          <div className="space-y-5 max-w-2xl">
            <SectionCard title="إعدادات نظام التشغيل المتقدمة" icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>}>
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--bg-card)' }}>
                  <div>
                    <h4 className="font-bold text-sm" style={{ color: 'var(--text-1)' }}>تشغيل التطبيق مع النظام (Auto-start)</h4>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-3)' }}>يقوم بفتح النظام فور إقلاع شاشة ويندوز تلقائياً</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" 
                           checked={settings.autostart === '1'}
                           onChange={e => upd('autostart', e.target.checked ? '1' : '0')} />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--bg-card)' }}>
                  <div>
                    <h4 className="font-bold text-sm" style={{ color: 'var(--text-1)' }}>تشغيل بكامل الشاشة (Full Screen / Kiosk)</h4>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-3)' }}>يفتح التطبيق بملء الشاشة، يمكنك التبديل بـ F11 لاحقاً</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" 
                           checked={settings.is_fullscreen === '1'}
                           onChange={e => upd('is_fullscreen', e.target.checked ? '1' : '0')} />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>

                <button onClick={saveStore} disabled={savingStore}
                  className="btn-neon w-full py-3 text-sm"
                  style={{ background: 'linear-gradient(135deg,#10b981,#34d399)', border: 'none', color: '#fff' }}>
                  {savingStore ? '⏳ جاري الحفظ والتطبيق...' : <>{Icon.save} تطبيق وحفظ الإعدادات الشاملة</>}
                </button>
              </div>
            </SectionCard>
          </div>
        )}

        {tab === 'about' && (
          <div className="max-w-lg">
            <div className="glass-card overflow-hidden">
              <div className="p-8 text-center" style={{ background: 'linear-gradient(135deg,rgba(99,102,241,0.05),rgba(16,185,129,0.05))' }}>
                <div className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center text-3xl font-black mb-4 shadow-lg shadow-emerald-500/20"
                     style={{ background: 'linear-gradient(135deg,#10b981,#34d399)', color: 'white' }}>
                  KS
                </div>
                <h2 className="text-2xl font-black mb-1" style={{ color: 'var(--text-1)' }}>KS POS Pro</h2>
                <p className="text-sm mb-6" style={{ color: 'var(--text-2)' }}>إصدار المتجر الشامل - 2026</p>
                
                <div className="space-y-4 text-sm text-right px-4">
                  <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--bg-card)' }}>
                    <span className="text-xl">👨‍💻</span>
                    <div>
                      <div className="text-xs" style={{ color: 'var(--text-3)' }}>المطور (Developer)</div>
                      <div className="font-bold" style={{ color: 'var(--text-1)' }}>KHALID SHUJAA</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 cursor-pointer transition-colors" 
                       style={{ background: 'var(--bg-card)' }}
                       onClick={() => window.api.system?.openExternal('https://wa.me/905525432976')}>
                    <div className="flex items-center gap-3">
                      <span className="text-xl">📱</span>
                      <div>
                        <div className="text-xs" style={{ color: 'var(--text-3)' }}>واتساب (WhatsApp)</div>
                        <div className="font-bold text-emerald-400" dir="ltr">00905525432976</div>
                      </div>
                    </div>
                    <span className="text-[10px]" style={{ color: 'var(--text-3)' }}>فتح الرابط ↗️</span>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 cursor-pointer transition-colors" 
                       style={{ background: 'var(--bg-card)' }}
                       onClick={() => window.api.system?.openExternal('mailto:khalidsalobaidy@gmail.com')}>
                    <div className="flex items-center gap-3">
                      <span className="text-xl">📧</span>
                      <div>
                        <div className="text-xs" style={{ color: 'var(--text-3)' }}>البريد الإلكتروني (Email)</div>
                        <div className="font-bold text-emerald-400" dir="ltr">khalidsalobaidy@gmail.com</div>
                      </div>
                    </div>
                    <span className="text-[10px]" style={{ color: 'var(--text-3)' }}>مراسلة ↗️</span>
                  </div>
                </div>
                
                <p className="mt-8 text-xs font-bold" style={{ color: 'var(--text-3)' }}>جميع الحقوق محفوظة للكابتن خالد ©</p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

