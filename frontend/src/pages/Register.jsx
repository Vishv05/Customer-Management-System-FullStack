// ============================================
// REGISTER PAGE
// ============================================
// New user registration page

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import WelcomeModal from '../components/WelcomeModal';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('checking');
  const [showWelcome, setShowWelcome] = useState(false);
  const [welcomeRole, setWelcomeRole] = useState('student');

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
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword || !formData.role) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      const result = await register(
        formData.name,
        formData.email,
        formData.password,
        formData.role
      );

      if (result.success) {
        setWelcomeRole(formData.role);
        setShowWelcome(true);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Registration failed. Please try again.');
      console.error('Register error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Customer Management System</h1>
          <p>Create a new account</p>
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
            <label htmlFor="role">Role</label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              disabled={loading || connectionStatus === 'disconnected'}
            >
              <option value="admin">Admin</option>
              <option value="student">User</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              disabled={loading || connectionStatus === 'disconnected'}
            />
          </div>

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
              placeholder="Create a password"
              disabled={loading || connectionStatus === 'disconnected'}
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              disabled={loading || connectionStatus === 'disconnected'}
            />
          </div>

          <button 
            type="submit" 
            className="btn-primary btn-block" 
            disabled={loading || connectionStatus === 'disconnected'}
          >
            {loading ? 'Creating Account...' : 'Register'}
          </button>
        </form>

        <div className="auth-footer">
          <p>
            Already have an account? <Link to="/login">Login here</Link>
          </p>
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

      <WelcomeModal
        isOpen={showWelcome}
        title="Welcome!"
        message={`Welcome ${formData.name}! Your account was created successfully. Please log in to continue.`}
        actionText="Go to Login"
        onClose={() => {
          setShowWelcome(false);
          navigate(`/login?role=${welcomeRole}`);
        }}
      />
    </div>
  );
};

export default Register;
