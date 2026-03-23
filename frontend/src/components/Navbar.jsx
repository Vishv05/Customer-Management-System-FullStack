// ============================================
// NAVBAR COMPONENT
// ============================================
// Top navigation bar with user info and logout

import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  return (
    <nav className="navbar" style={{
      background: isDarkMode ? '#1a1a1a' : '#ffffff',
      borderBottom: `1px solid ${isDarkMode ? '#333333' : '#e6ebf1'}`,
      color: isDarkMode ? '#ffffff' : '#333333'
    }}>
      <div className="navbar-brand">
        <h2 style={{ color: isDarkMode ? '#ffffff' : '#333333' }}>Customer Management System</h2>
      </div>
      <div className="navbar-user" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <button
          onClick={toggleDarkMode}
          style={{
            background: isDarkMode ? '#3d3d3d' : '#f0f0f0',
            color: isDarkMode ? '#ffd700' : '#ff9900',
            border: 'none',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            cursor: 'pointer',
            fontSize: '1.2rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s'
          }}
          onMouseOver={(e) => {
            e.target.style.background = isDarkMode ? '#4d4d4d' : '#e0e0e0';
          }}
          onMouseOut={(e) => {
            e.target.style.background = isDarkMode ? '#3d3d3d' : '#f0f0f0';
          }}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDarkMode ? '☀️' : '🌙'}
        </button>
        <span className="user-name" style={{ color: isDarkMode ? '#b0b0b0' : '#333333' }}>👤 {user?.name || 'Admin'}</span>
        <button onClick={handleLogout} className="btn-logout" style={{
          background: '#f44336',
          color: 'white',
          border: 'none',
          padding: '0.6rem 1.2rem',
          borderRadius: '6px',
          cursor: 'pointer',
          fontWeight: '600',
          transition: 'all 0.3s'
        }}
          onMouseOver={(e) => e.target.style.background = '#d32f2f'}
          onMouseOut={(e) => e.target.style.background = '#f44336'}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
