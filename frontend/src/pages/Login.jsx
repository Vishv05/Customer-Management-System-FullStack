// ============================================
// LOGIN PAGE
// ============================================
// User authentication page

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('checking');

  // Check API connection on mount
  useEffect(() => {
    checkApiConnection();
  }, []);

  const checkApiConnection = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/me', {
        headers: { 'Authorization': 'Bearer dummy' }
      });
      // Accept any response (including 401) as connected - means server is running
      // Only 'disconnected' if there's a network error
      setConnectionStatus('connected');
    } catch (err) {
      console.error('Connection check error:', err);
      setConnectionStatus('disconnected');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Validation
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      const result = await login(formData.email, formData.password);
      console.log('Login result:', result);

      if (result.success) {
        const userData = result.user;
        console.log('User logged in successfully');
        console.log('User role:', userData?.role);
        
        // The PublicRoute will handle the redirect based on role
        // For now, just show success - component will auto-redirect
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Login failed. Please try again.');
      console.error('Login error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Customer Management System</h1>
          <p>Login to your account</p>
        </div>

        {/* Connection Status */}
        {connectionStatus === 'disconnected' && (
          <div className="alert alert-warning">
            ⚠️ <strong>Cannot connect to backend server.</strong>
            <br />Make sure the backend is running: <code>npm start</code> in the backend folder
          </div>
        )}

        {connectionStatus === 'checking' && (
          <div className="alert alert-info">
            ℹ️ Checking connection...
          </div>
        )}

        {error && (
          <div className="error-message">
            ❌ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              disabled={loading || connectionStatus === 'disconnected'}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              disabled={loading || connectionStatus === 'disconnected'}
            />
          </div>

          <button 
            type="submit" 
            className="btn-primary btn-block" 
            disabled={loading || connectionStatus === 'disconnected'}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account? <Link to="/register">Register here</Link>
          </p>
        </div>

        <div className="demo-credentials">
          <p><strong>Demo Credentials:</strong></p>
          <p>Email: admin@example.com</p>
          <p>Password: admin123</p>
        </div>
      </div>

      <style jsx>{`
        .alert {
          padding: 12px;
          border-radius: 6px;
          margin-bottom: 1.5rem;
          font-size: 0.9rem;
          line-height: 1.5;
        }

        .alert-warning {
          background-color: #fff3cd;
          border: 1px solid #ffc107;
          color: #856404;
        }

        .alert-info {
          background-color: #d1ecf1;
          border: 1px solid #17a2b8;
          color: #0c5460;
        }

        .alert code {
          background: rgba(0, 0, 0, 0.1);
          padding: 2px 6px;
          border-radius: 3px;
          font-family: monospace;
        }
      `}</style>
    </div>
  );
};

export default Login;
