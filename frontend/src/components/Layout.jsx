import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import {
  LayoutDashboard, Calculator, FileText, Leaf, Target,
  Users, BarChart2, LogOut, Leaf as LeafIcon, ClipboardList
} from 'lucide-react'

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  const navItems = [
    { to: '/dashboard', icon: <LayoutDashboard size={16} />, label: 'Dashboard' },
    { to: '/calculator', icon: <Calculator size={16} />, label: 'Calculator' },
    { to: '/records', icon: <ClipboardList size={16} />, label: 'Records' },
    { to: '/reports', icon: <FileText size={16} />, label: 'Reports' },
    { to: '/recommendations', icon: <Leaf size={16} />, label: 'Eco Tips' },
    { to: '/goals', icon: <Target size={16} />, label: 'Goals' },
  ]

  const adminItems = user?.role === 'admin' ? [
    { to: '/admin', icon: <Users size={16} />, label: 'Admin Panel' },
  ] : []

  const analystItems = ['analyst', 'authority', 'admin'].includes(user?.role) ? [
    { to: '/analyst', icon: <BarChart2 size={16} />, label: 'Analytics' },
  ] : []

  const roleBadgeClass = {
    admin: 'badge badge-orange',
    general: 'badge badge-green',
    organization: 'badge badge-blue',
    analyst: 'badge badge-purple',
    authority: 'badge badge-orange',
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">
            <LeafIcon size={18} color="#0a0f0a" />
          </div>
          <h2>CarbonTrack</h2>
          <span>Emission Management</span>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">
            <div className="nav-section-label">Main</div>
            {navItems.map(item => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>

          {(adminItems.length > 0 || analystItems.length > 0) && (
            <div className="nav-section">
              <div className="nav-section-label">Advanced</div>
              {[...analystItems, ...adminItems].map(item => (
                <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                  {item.icon}
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">
                <span className={roleBadgeClass[user?.role] || 'badge badge-green'}>{user?.role}</span>
              </div>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <LogOut size={14} /> <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}
