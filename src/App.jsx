import { useEffect } from 'react'
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'
import Login from './pages/Login/Login'
import Layout from './components/Layout/Layout'
import POS from './pages/POS/POSScreen'
import Products from './pages/Products/Products'
import Customers from './pages/Customers/Customers'
import Reports from './pages/Reports/Reports'
import Settings from './pages/Settings/Settings'
import Sales from './pages/Sales/Sales'
import Suppliers from './pages/Suppliers/Suppliers'

function PrivateRoute({ children }) {
  const isLoggedIn = useAuthStore(s => s.isLoggedIn)
  return isLoggedIn ? children : <Navigate to="/login" replace />
}

function ProtectedRoute({ children, id }) {
  const user = useAuthStore(s => s.user)
  if (user?.role === 'admin' || user?.permissions?.includes('all') || user?.permissions?.includes(id)) {
    return children;
  }
  // البحث عن أول صلاحية يمتلكها المستخدم لتوجيهه إليها لو دخل رابط غير مصرح له
  const firstPerm = user?.permissions?.[0] || 'pos';
  return <Navigate to={`/${firstPerm}`} replace />
}

export default function App() {
  return (
    <Router>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: 'var(--bg-surface)',
            color: 'var(--text-1)',
            border: '1px solid #252840',
            fontFamily: 'Cairo, sans-serif',
            direction: 'rtl',
          },
          duration: 2500,
        }}
      />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }>
          <Route index element={<Navigate to="/pos" replace />} />
          <Route path="pos"       element={<POS />} /> {/* البيع مسموح غالبا للكل لو ما عنده صلاحية يتم توجيهه للبيع كافتراضي */}
          <Route path="products"  element={<ProtectedRoute id="products"><Products /></ProtectedRoute>} />
          <Route path="customers" element={<ProtectedRoute id="customers"><Customers /></ProtectedRoute>} />
          <Route path="reports"   element={<ProtectedRoute id="reports"><Reports /></ProtectedRoute>} />
          <Route path="settings"  element={<ProtectedRoute id="settings"><Settings /></ProtectedRoute>} />
          <Route path="sales"     element={<ProtectedRoute id="sales"><Sales /></ProtectedRoute>} />
          <Route path="suppliers" element={<ProtectedRoute id="suppliers"><Suppliers /></ProtectedRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}
