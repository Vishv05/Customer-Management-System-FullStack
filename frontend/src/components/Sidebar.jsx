// ============================================
// SIDEBAR COMPONENT
// ============================================
// Side navigation menu

import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();
  const location = useLocation();
  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';
  const isAdminPanel = location.pathname.startsWith('/admin');

  // Regular user navigation (Customer Management)
  const regularNavigation = (
    <>
      <NavLink
        to="/dashboard"
        className={({ isActive }) => (isActive ? 'menu-item active' : 'menu-item')}
      >
        <span className="icon">📊</span>
        <span>Dashboard</span>
      </NavLink>

      <NavLink
        to="/customers"
        className={({ isActive }) => (isActive ? 'menu-item active' : 'menu-item')}
      >
        <span className="icon">👥</span>
        <span>Customers</span>
      </NavLink>

      <NavLink
        to="/customers/add"
        className={({ isActive }) => (isActive ? 'menu-item active' : 'menu-item')}
      >
        <span className="icon">➕</span>
        <span>Add Customer</span>
      </NavLink>

      <NavLink
        to="/complaints"
        className={({ isActive }) => (isActive ? 'menu-item active' : 'menu-item')}
      >
        <span className="icon">📋</span>
        <span>Complaints</span>
      </NavLink>

      <NavLink
        to="/complaints/add"
        className={({ isActive }) => (isActive ? 'menu-item active' : 'menu-item')}
      >
        <span className="icon">➕</span>
        <span>Add Complaint</span>
      </NavLink>

      {isAdmin && (
        <>
          <div className="sidebar-divider"></div>
          <NavLink
            to="/admin"
            className={({ isActive }) => (isActive ? 'menu-item active admin-item' : 'menu-item admin-item')}
          >
            <span className="icon">🛡️</span>
            <span>Admin Panel</span>
          </NavLink>
        </>
      )}
    </>
  );

  // Admin navigation (only for admin panel)
  const adminNavigation = (
    <>
      <div style={{ paddingRight: '1rem' }}>
        <div style={{
          fontSize: '0.75rem',
          fontWeight: '700',
          color: '#999',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          marginBottom: '1rem',
          marginTop: '0.5rem'
        }}>
          🛡️ System Administration
        </div>
      </div>

      <div style={{
        fontSize: '0.75rem',
        fontWeight: '700',
        color: '#999',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        margin: '1rem 0 0.5rem 0',
        paddingRight: '1rem'
      }}>
        👥 Management
      </div>

      <NavLink
        to="/admin"
        className={({ isActive }) => (isActive && location.pathname === '/admin' ? 'menu-item active' : 'menu-item')}
      >
        <span className="icon">👤</span>
        <span>User Management</span>
      </NavLink>

      <NavLink
        to="/admin?tab=activity"
        className={({ isActive }) => (isActive || location.search.includes('tab=activity') ? 'menu-item active' : 'menu-item')}
      >
        <span className="icon">📊</span>
        <span>Activity Logs</span>
      </NavLink>

      <NavLink
        to="/admin?tab=settings"
        className={({ isActive }) => (isActive || location.search.includes('tab=settings') ? 'menu-item active' : 'menu-item')}
      >
        <span className="icon">⚙️</span>
        <span>System Settings</span>
      </NavLink>

      <div className="sidebar-divider"></div>

      <div style={{
        fontSize: '0.75rem',
        fontWeight: '700',
        color: '#999',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        margin: '1rem 0 0.5rem 0',
        paddingRight: '1rem'
      }}>
        📈 Reports & Data
      </div>

      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          // This would trigger export functionality
        }}
        className="menu-item"
        title="Export all data"
      >
        <span className="icon">📥</span>
        <span>Export Data</span>
      </a>

      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          // This would trigger backup functionality
        }}
        className="menu-item"
        title="Backup database"
      >
        <span className="icon">💾</span>
        <span>Backup Database</span>
      </a>
    </>
  );

  return (
    <aside className="sidebar">
      <div className="sidebar-menu">
        {isAdminPanel ? adminNavigation : regularNavigation}
      </div>
    </aside>
  );
};

export default Sidebar;
