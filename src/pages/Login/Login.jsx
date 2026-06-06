import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'

export default function Login() {
  const navigate = useNavigate()
  const login = useAuthStore(s => s.login)
  const [form, setForm] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  
  // تذكرني لاحقا
  const [remember, setRemember] = useState(false)

  // نسيت كلمة السر
  const [showForgot, setShowForgot] = useState(false)
  const [forgotStep, setForgotStep] = useState(1) // 1: username, 2: answer, 3: new password
  const [recoverUsername, setRecoverUsername] = useState('')
  const [secQuestion, setSecQuestion] = useState('')
  const [secAnswer, setSecAnswer] = useState('')
  const [newPass, setNewPass] = useState('')
  const [recoverLoading, setRecoverLoading] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('ks_pos_username')
    if (saved) {
      setForm(f => ({ ...f, username: saved }))
      setRemember(true)
    }
  }, [])

  const handleLogin = async () => {
    if (!form.username || !form.password) {
      toast.error('أدخل اسم المستخدم وكلمة المرور')
      return
    }
    setLoading(true)
    try {
      const api = window.api || mockApi
      const res = await api.auth.login(form)
      if (res.success) {
        if (remember) {
          localStorage.setItem('ks_pos_username', form.username)
        } else {
          localStorage.removeItem('ks_pos_username')
        }
        login(res.user)
        navigate('/pos')
      } else {
        toast.error(res.message || 'خطأ في تسجيل الدخول')
      }
    } catch (e) {
      toast.error('حدث خطأ')
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => { if (e.key === 'Enter') handleLogin() }

  // ── دوال استعادة كلمة المرور ──
  const handleCheckUsername = async () => {
    if (!recoverUsername) return toast.error('أدخل اسم المستخدم أولاً')
    setRecoverLoading(true)
    try {
      const api = window.api
      const res = await api.auth.getSecurityQuestion(recoverUsername)
      if (res.success) {
        setSecQuestion(res.question)
        setForgotStep(2)
      } else {
        toast.error(res.message || 'المستخدم غير موجود')
      }
    } catch (e) { toast.error('حدث خطأ') }
    finally { setRecoverLoading(false) }
  }

  const handleRecover = async () => {
    if (!secAnswer || !newPass) return toast.error('يرجى ملء جميع الحقول')
    setRecoverLoading(true)
    try {
      const api = window.api
      const res = await api.auth.recoverPassword({ username: recoverUsername, answer: secAnswer, newPassword: newPass })
      if (res.success) {
        toast.success('تم تغيير كلمة المرور بنجاح!')
        setShowForgot(false)
        setForm(f => ({ ...f, username: recoverUsername, password: '' }))
      } else {
        toast.error(res.message || 'فشلت عملية الاستعادة')
      }
    } catch (e) { toast.error('حدث خطأ') }
    finally { setRecoverLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
         style={{ background: 'transparent' }}>

      {/* خلفية زجاجية متحركة */}
      <div className="glass-bg-container">
        <div className="glass-blob glass-blob-1" />
        <div className="glass-blob glass-blob-2" />
        <div className="glass-blob glass-blob-3" />
        <div className="glass-blob glass-blob-4" />
        <div className="glass-prism-ray" />
        <div className="glass-prism-ray" />
        <div className="glass-prism-ray" />
        <div className="glass-grid-overlay" />
        <div className="glass-scanline" />
        <div className="glass-vignette" />
      </div>

      <div className="relative z-10 w-full max-w-sm mx-4 animate-fadeIn">
        {/* الشعار */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-4"
               style={{ background: 'linear-gradient(135deg, #10b981, #34d399)', boxShadow: '0 0 40px rgba(16,185,129,0.4)' }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
              <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 7h13M9 21a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z"
                    stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className="text-3xl font-black tracking-tight"
              style={{ background: 'linear-gradient(135deg, #e2e8f0, #34d399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            KS POS Pro
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-2)' }}>نظام نقطة البيع الاحترافي</p>
        </div>

        {/* ── صندوق الدخول الثابت ── */}
        <div style={{ width: '380px', margin: '0 auto', position: 'relative', zIndex: 10 }}>
          <div style={{ 
            background: 'rgba(10, 10, 30, 0.55)', 
            backdropFilter: 'blur(24px) saturate(1.4)',
            WebkitBackdropFilter: 'blur(24px) saturate(1.4)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'block',
            padding: '2.5rem 2rem',
            borderRadius: '24px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            
            {/* إضاءة خفيفة ثابتة للجمالية */}
            <div className="absolute top-0 left-0 w-full h-1" style={{ background: 'linear-gradient(90deg, transparent, #10b981, transparent)' }}></div>
            
            <div className="relative z-[300] h-full flex flex-col justify-center">
              <h2 className="text-xl font-black mb-8 text-center tracking-wide" style={{ color: 'var(--text-1)' }}>
                تسجيل الدخول
              </h2>

              {/* اسم المستخدم */}
              <div className="mb-5 relative z-[300]">
                <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-3)' }}>
                  اسم المستخدم
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={form.username}
                    onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                    onKeyDown={handleKey}
                    placeholder="admin"
                    className="w-full px-4 py-3.5 rounded-xl text-sm outline-none transition-all relative z-[300]"
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid #252840',
                      color: 'var(--text-1)',
                      pointerEvents: 'auto'
                    }}
                    onFocus={e => e.target.style.borderColor = '#10b981'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'}
                    autoComplete="off"
                  />
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-3)', zIndex: 301 }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z"
                            stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </span>
                </div>
              </div>

              {/* كلمة المرور */}
              <div className="mb-4 relative z-[300]">
                <label className="block text-sm font-semibold mb-2" style={{ color: 'var(--text-3)' }}>
                  كلمة المرور
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    onKeyDown={handleKey}
                    placeholder="••••••••"
                    className="w-full px-4 py-3.5 rounded-xl text-sm outline-none transition-all relative z-[300]"
                    style={{
                      background: 'var(--bg-surface)',
                      border: '1px solid #252840',
                      color: 'var(--text-1)',
                      pointerEvents: 'auto'
                    }}
                    onFocus={e => e.target.style.borderColor = '#10b981'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(v => !v)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-auto transition-colors hover:text-white"
                    style={{ color: 'var(--text-3)', zIndex: 301 }}>
                    {showPass
                      ? <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                      : <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/></svg>
                    }
                  </button>
                </div>
              </div>

              {/* تذكرني + نسيت كلمة المرور */}
              <div className="flex items-center justify-between mb-6 text-sm relative z-[300]">
                <label className="flex items-center gap-2 cursor-pointer group" style={{ color: 'var(--text-2)' }}>
                  <div className="relative w-4 h-4 flex items-center justify-center rounded border transition-colors"
                       style={{ borderColor: remember ? '#10b981' : 'var(--border)', background: remember ? '#10b981' : 'transparent' }}>
                    <input type="checkbox" className="absolute opacity-0 w-full h-full cursor-pointer" checked={remember} onChange={e => setRemember(e.target.checked)} />
                    {remember && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round"><polyline points="20 6 9 17 4 12"></polyline></svg>}
                  </div>
                  <span className="group-hover:text-white transition-colors">تذكرني لاحقاً</span>
                </label>
                <button type="button" onClick={() => { setShowForgot(true); setForgotStep(1); setRecoverUsername(form.username); }} 
                        className="hover:underline transition-colors" style={{ color: '#10b981' }}>
                  نسيت كلمة المرور؟
                </button>
              </div>

              {/* زر الدخول */}
              <button
                onClick={handleLogin}
                disabled={loading}
                className="w-full py-3.5 rounded-xl font-bold text-white transition-all text-sm relative z-[300]"
                style={{
                  background: loading ? '#374151' : 'linear-gradient(135deg, #10b981, #059669)',
                  boxShadow: loading ? 'none' : '0 4px 20px rgba(16,185,129,0.3)',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  pointerEvents: 'auto'
                }}>
                  {loading
                    ? <span className="flex items-center justify-center gap-2">
                        <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none">
                          <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="4" strokeOpacity="0.3"/>
                          <path d="M12 2a10 10 0 0110 10" stroke="white" strokeWidth="4" strokeLinecap="round"/>
                        </svg>
                        جاري الدخول...
                      </span>
                    : 'تسجيل الدخول'
                  }
              </button>

              {/* تلميح */}
              <p className="text-center text-xs mt-5" style={{ color: 'var(--text-3)' }}>
                المستخدم الافتراضي: <span style={{ color: '#10b981' }}>admin</span> / <span style={{ color: '#10b981' }}>admin123</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* حقوق المطور - زاوية يمنى سفلية */}
      <div className="absolute bottom-6 right-6 z-20">
        <div className="cyber-container noselect">
          <div className="canvas">
            {Array.from({ length: 25 }).map((_, i) => (
              <div key={i} className={`tracker tr-${i + 1}`}></div>
            ))}
            <div className="cyber-card">
              <p className="cyber-prompt">المطور</p>
              <div className="title" dir="ltr">
                <span style={{ color: 'white' }}>KHALID</span><br /><span className="highlight">SHUJAA</span>
              </div>
              
              <div className="glowing-elements">
                <div className="glow-1"></div>
                <div className="glow-2"></div>
                <div className="glow-3"></div>
              </div>
              
              <div className="subtitle" dir="ltr">
                <div className="mb-2">WhatsApp:</div>
                <span className="highlight text-sm">+90 552 543 2976</span>
              </div>
              
              <div className="card-particles">
                <span></span><span></span><span></span>
                <span></span><span></span><span></span>
              </div>
              
              <div className="corner-elements">
                <span></span><span></span><span></span><span></span>
              </div>
              
              <div className="scan-line"></div>
              <div className="cyber-lines">
                <span></span><span></span><span></span><span></span>
              </div>
              <div className="card-glare"></div>
            </div>
          </div>
        </div>
      </div>
      {/* ── نافذة نسيت كلمة المرور ── */}
      {showForgot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn" 
             style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}>
          <div className="w-full max-w-sm rounded-2xl p-6"
               style={{ background: 'rgba(10, 10, 30, 0.65)', backdropFilter: 'blur(28px) saturate(1.5)', WebkitBackdropFilter: 'blur(28px) saturate(1.5)', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 50px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)' }}>
            
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg">استعادة كلمة المرور</h3>
              <button onClick={() => setShowForgot(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            {forgotStep === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-2 text-gray-400">اسم المستخدم</label>
                  <input type="text" value={recoverUsername} onChange={e => setRecoverUsername(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl text-sm"
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }} autoFocus />
                </div>
                <button onClick={handleCheckUsername} disabled={recoverLoading}
                  className="w-full py-3 rounded-xl font-bold text-white transition"
                  style={{ background: 'linear-gradient(135deg, #10b981, #059669)', opacity: recoverLoading ? 0.7 : 1 }}>
                  {recoverLoading ? 'جاري التحقق...' : 'التالي'}
                </button>
              </div>
            )}

            {forgotStep === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm mb-2 text-gray-400">سؤال الأمان الخاص بك</label>
                  <div className="px-4 py-3 rounded-xl text-sm font-semibold mb-4 text-emerald-400"
                       style={{ background: 'rgba(16,185,129,0.1)' }}>
                    {secQuestion}
                  </div>
                  <label className="block text-sm mb-2 text-gray-400">إجابة سؤال الأمان</label>
                  <input type="text" value={secAnswer} onChange={e => setSecAnswer(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl text-sm mb-4"
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }} autoFocus />
                  
                  <label className="block text-sm mb-2 text-gray-400">كلمة المرور الجديدة</label>
                  <input type="password" value={newPass} onChange={e => setNewPass(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl text-sm"
                    style={{ background: 'var(--bg-surface)', border: '1px solid var(--border)' }} />
                </div>
                <div className="flex gap-2 pt-2">
                  <button onClick={() => setForgotStep(1)} type="button"
                    className="py-3 px-4 rounded-xl font-bold transition hover:bg-white/5"
                    style={{ color: 'var(--text-3)' }}>رجوع</button>
                  <button onClick={handleRecover} disabled={recoverLoading}
                    className="flex-1 py-3 rounded-xl font-bold text-white transition"
                    style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                    {recoverLoading ? 'جاري التحفظ...' : 'حفظ كلمة المرور'}
                  </button>
                </div>
              </div>
            )}
            
          </div>
        </div>
      )}

    </div>
  )
}

// comment for vite to rebuild