// ============================================
// AUTHENTICATION CONTEXT
// ============================================
// Global state management for user authentication

import { createContext, useContext, useState, useEffect } from 'react';
import { login as loginAPI, register as registerAPI } from '../services/api';

// Create Auth Context
const AuthContext = createContext();

const isAdminRole = (role = '') => {
  const normalized = String(role).toLowerCase().trim();
  return normalized === 'admin' || normalized === 'superadmin';
};

const getPortRoleMode = () => {
  if (typeof window === 'undefined') return null;
  if (window.location.port === '5173') return 'admin';
  if (window.location.port === '5174') return 'user';
  return null;
};

const isRoleAllowedOnCurrentPort = (role = '') => {
  const mode = getPortRoleMode();
  if (!mode) return true;
  return mode === 'admin' ? isAdminRole(role) : !isAdminRole(role);
};

const getPortRoleMessage = () => {
  const mode = getPortRoleMode();
  if (mode === 'admin') {
    return 'Port 5173 is reserved for Admin. Please login with an admin account.';
  }
  if (mode === 'user') {
    return 'Port 5174 is reserved for User. Please login with a student/user account.';
  }
  return 'This account is not allowed on the current port.';
};

/**
 * Custom hook to use auth context
 * Usage: const { user, login, logout } = useAuth();
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

/**
 * Auth Provider Component
 * Wraps app to provide authentication state
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Check if user is logged in on mount
   * Restore user from localStorage with tab-isolation
   */
  useEffect(() => {
    const checkAuth = () => {
      try {
        const token = localStorage.getItem('token');
        const userData = localStorage.getItem('user');

        if (token && userData) {
          const parsedUser = JSON.parse(userData);
          
          // Validate the user data is valid
          if (parsedUser && parsedUser._id && parsedUser.role) {
            if (isRoleAllowedOnCurrentPort(parsedUser.role)) {
              setUser(parsedUser);
              console.log('✅ User restored from localStorage:', parsedUser.name, 'Role:', parsedUser.role);
            } else {
              console.warn('⚠️ Stored session role not allowed on this port. Clearing session.');
              localStorage.removeItem('token');
              localStorage.removeItem('user');
            }
          } else {
            console.warn('⚠️ Invalid user data in localStorage');
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        }
      } catch (err) {
        console.error('Auth check error:', err);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  /**
   * Login function
   */
  const login = async (email, password) => {
    try {
      setError(null);
      const response = await loginAPI({ email, password });

      if (response.success) {
        const { user: userData, token } = response.data;

        if (!isRoleAllowedOnCurrentPort(userData?.role)) {
          const message = getPortRoleMessage();
          setError(message);
          return { success: false, message };
        }

        // Save to localStorage
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));

        // Update state
        setUser(userData);

        return { success: true, user: userData };
      }

      return { success: false, message: response.message || 'Login failed' };
    } catch (err) {
      console.error('Login Error Details:', err);
      
      // Detailed error handling
      let errorMessage = 'Login failed';
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.request) {
        errorMessage = 'Cannot connect to server. Is the backend running on port 5000?';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  /**
   * Register function
   */
  const register = async (name, email, password, role) => {
    try {
      setError(null);
      console.log('Registering with role:', role);
      const response = await registerAPI({ name, email, password, role });
      console.log('Register API response:', response);
      console.log('Full response:', JSON.stringify(response, null, 2));

      if (response.success) {
        const { user: userData } = response.data;
        console.log('User data from register:', userData);
        console.log('User role in response:', userData?.role);

        return { success: true, user: userData };
      }

      return { success: false, message: response.message || 'Registration failed' };
    } catch (err) {
      console.error('Register Error Details:', err);
      
      // Detailed error handling
      let errorMessage = 'Registration failed';
      
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.request) {
        errorMessage = 'Cannot connect to server. Is the backend running on port 5000?';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      return { success: false, message: errorMessage };
    }
  };

  /**
   * Logout function
   */
  const logout = () => {
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    // Clear state
    setUser(null);
    setError(null);
  };

  // Context value
  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
