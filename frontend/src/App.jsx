import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Calculator from './pages/Calculator'
import Records from './pages/Records'
import Reports from './pages/Reports'
import Recommendations from './pages/Recommendations'
import Goals from './pages/Goals'
import AdminPanel from './pages/AdminPanel'
import AnalystView from './pages/AnalystView'

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loader-full"><div className="spinner" /></div>
  if (!user) return <Navigate to="/login" />
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="calculator" element={<Calculator />} />
            <Route path="records" element={<Records />} />
            <Route path="reports" element={<Reports />} />
            <Route path="recommendations" element={<Recommendations />} />
            <Route path="goals" element={<Goals />} />
            <Route path="admin" element={
              <ProtectedRoute roles={['admin']}><AdminPanel /></ProtectedRoute>
            } />
            <Route path="analyst" element={
              <ProtectedRoute roles={['analyst', 'authority', 'admin']}><AnalystView /></ProtectedRoute>
            } />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
