import { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import toast from 'react-hot-toast'
import EndOfDayModal from './EndOfDayModal'

const navItems = [
  { id: 'pos',       path: '/pos',       label: 'البيع',      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 7h13M9 21a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg> },
  { id: 'products',  path: '/products',  label: 'المنتجات',   icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" stroke="currentColor" strokeWidth="2"/><polyline points="3.27 6.96 12 12.01 20.73 6.96" stroke="currentColor" strokeWidth="2"/><line x1="12" y1="22.08" x2="12" y2="12" stroke="currentColor" strokeWidth="2"/></svg> },
  { id: 'customers', path: '/customers', label: 'العملاء',    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg> },
  { id: 'suppliers', path: '/suppliers', label: 'الموردين',   icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg> },
  { id: 'reports',   path: '/reports',   label: 'التقارير',   icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><line x1="18" y1="20" x2="18" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="20" x2="12" y2="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><line x1="6" y1="20" x2="6" y2="14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg> },
  { id: 'sales',     path: '/sales',     label: 'المبيعات',   icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 7h13M9 21a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg> },
  { id: 'settings',  path: '/settings',  label: 'الإعدادات', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" stroke="currentColor" strokeWidth="2"/></svg> },
]

export default function Layout() {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [showEndOfDay, setShowEndOfDay] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
    toast.success('تم تسجيل الخروج')
  }

  const [settings, setSettings] = useState({})
  useEffect(() => {
    window.api?.settings?.get?.().then(setSettings).catch(() => {})
  }, [])

  const win = window.api?.window

  const filteredNavItems = navItems.filter(item => {
    if (user?.role === 'admin') return true;
    if (user?.permissions?.includes('all')) return true;
    return user?.permissions?.includes(item.id);
  });

  return (
    <div className="flex h-screen overflow-hidden relative" style={{ background: 'transparent' }}>

      {/* ═══ Crystal Aurora Glass Background ═══ */}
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

      {/* ═══ Sidebar (Glass) ═══ */}
      <aside
        className="glass-sidebar layout-sidebar flex flex-col transition-all duration-300 flex-shrink-0"
        style={{
          width: collapsed ? '72px' : '220px',
          zIndex: 10,
        }}>

        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)', minHeight: '64px' }}>
          {settings.store_logo ? (
            <div className="flex-shrink-0 w-14 h-14 rounded-xl overflow-hidden bg-white/5 flex items-center justify-center">
              <img src={settings.store_logo} alt="Logo" className="w-full h-full object-contain" />
            </div>
          ) : (
            <div className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center"
                 style={{ background: 'linear-gradient(135deg,#10b981,#34d399)' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13l-1.5 7h13M9 21a1 1 0 100-2 1 1 0 000 2zm8 0a1 1 0 100-2 1 1 0 000 2z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          )}
          {!collapsed && (
            <div className="animate-fadeIn overflow-hidden">
              <div className="text-xl font-black" style={{ color: 'var(--text-1)' }}>KS POS</div>
              <div className="text-xs" style={{ color: 'var(--text-2)' }}>{settings.store_name || 'محلات أبو علاء'}</div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-3 space-y-1 px-2 overflow-y-auto">
          {filteredNavItems.map(item => (
            <NavLink key={item.path} to={item.path}
              className={({ isActive }) => `nav-btn ${isActive ? 'active' : ''}`}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              {!collapsed && (
                <span className="text-base font-bold animate-fadeIn truncate">{item.label}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className="p-2 border-t space-y-1" style={{ borderColor: 'var(--border)' }}>
          {/* Collapse btn */}
          <button
            onClick={() => setCollapsed(v => !v)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl transition-all hover:bg-white/5"
            style={{ color: 'var(--text-2)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                 style={{ transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s' }}>
              <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            {!collapsed && <span className="text-xs">طي القائمة</span>}
          </button>

          {/* User info */}
          <div className="flex items-center gap-2 px-3 py-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold text-white"
                 style={{ background: 'linear-gradient(135deg,#10b981,#34d399)' }}>
              {user?.full_name?.[0] || 'م'}
            </div>
            {!collapsed && (
              <div className="animate-fadeIn overflow-hidden flex-1 min-w-0">
                <div className="text-xs font-bold truncate" style={{ color: 'var(--text-1)' }}>{user?.full_name}</div>
                <div className="text-xs" style={{ color: 'var(--text-2)' }}>{user?.role === 'admin' ? 'مدير' : 'كاشير'}</div>
              </div>
            )}
          </div>

          {/* End of Day Button */}
          {(user?.role === 'admin' || user?.permissions?.includes('all') || user?.permissions?.includes('reports')) && (
            <button onClick={() => setShowEndOfDay(true)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all"
              style={{ background: 'linear-gradient(135deg,rgba(16,185,129,0.1),rgba(52,211,153,0.1))', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)' }}>
              <span style={{ fontSize: '18px' }}>⭐</span>
              {!collapsed && <span className="text-sm font-bold animate-fadeIn">إقفال اليوم</span>}
            </button>
          )}

          {/* Logout */}
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all hover:bg-red-500/10"
            style={{ color: '#ef4444', border: '1px solid transparent' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            {!collapsed && <span className="text-sm font-semibold animate-fadeIn">تسجيل الخروج</span>}
          </button>
        </div>
      </aside>

      {/* ═══ Main Content ═══ */}
      <div className="flex flex-col flex-1 overflow-hidden">

        {/* Titlebar */}
        <div className="glass-titlebar layout-titlebar drag-region flex items-center justify-between px-4 flex-shrink-0"
             style={{ height: '40px', zIndex: 10 }}>
          <div className="text-sm font-bold" style={{ color: 'var(--text-2)' }}>
            KS POS Pro — {user?.full_name}
          </div>
          <div className="no-drag flex items-center gap-2">
            <ThemeToggle />
            {/* Clock */}
            <Clock />
            <div style={{ width: '1px', height: '14px', background: 'var(--border)', margin: '0 6px' }} />
            {win && <>
              <WinBtn onClick={() => win.minimize()} color="#f59e0b" title="تصغير">─</WinBtn>
              <WinBtn onClick={() => win.maximize()} color="#10b981" title="تكبير">□</WinBtn>
              <WinBtn onClick={() => win.close()}    color="#ef4444" title="إغلاق">✕</WinBtn>
            </>}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto w-full relative" style={{ zIndex: 5 }}>
          <Outlet />
        </div>
      </div>
      
      {showEndOfDay && <EndOfDayModal onClose={() => setShowEndOfDay(false)} />}
    </div>
  )
}

function WinBtn({ onClick, color, title, children }) {
  return (
    <button onClick={onClick} title={title}
      className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold transition-all hover:opacity-80"
      style={{ background: `${color}20`, color, border: `1px solid ${color}30` }}>
      {children}
    </button>
  )
}

function Clock() {
  const [time, setTime] = useState(new Date().toLocaleTimeString('en-US'))
  useEffect(() => {
    const id = setInterval(() => setTime(new Date().toLocaleTimeString('en-US')), 1000)
    return () => clearInterval(id)
  })
  return <span className="text-xs font-mono" style={{ color: 'var(--text-2)' }}>{time}</span>
}

function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') !== 'light')

  useEffect(() => {
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.setAttribute('data-theme', 'light')
      localStorage.setItem('theme', 'light')
    }
  }, [isDark])

  return (
    <div className="btn-color-mode-switch mx-2">
      <input type="checkbox" name="color_mode" id="color_mode" 
             checked={isDark} onChange={(e) => setIsDark(e.target.checked)} />
      <label htmlFor="color_mode" data-on="ليلي" data-off="نهاري" className="btn-color-mode-switch-inner"></label>
    </div>
  )
}
