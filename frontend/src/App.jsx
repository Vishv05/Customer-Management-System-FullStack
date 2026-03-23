// ============================================
// MAIN APP COMPONENT
// ============================================
// Root component with routing and auth context

import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import StudentProfile from './pages/StudentProfile';
import CustomerList from './pages/CustomerList';
import AddCustomer from './pages/AddCustomer';
import EditCustomer from './pages/EditCustomer';
import ViewCustomer from './pages/ViewCustomer';
import ComplaintList from './pages/ComplaintList';
import AddComplaint from './pages/AddComplaint';
import EditComplaint from './pages/EditComplaint';
import ViewComplaint from './pages/ViewComplaint';
import Layout from './components/Layout';

/**
 * Protected Route Component
 * Redirects to login if user is not authenticated
 */
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  return user ? children : <Navigate to="/login" />;
};

/**
 * Role Redirect Component
 * Sends users to their allowed dashboard ONLY if they're on the root path
 * Does NOT redirect if they're already on a specific route
 */
const RoleRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  const role = user.role?.toLowerCase() || 'student';
  const targetPath = role === 'admin' || role === 'superadmin' ? '/admin' : '/dashboard';
  return <Navigate to={targetPath} />;
};

/**
 * Public Route Component
 * Handles login and register routes with different logic
 * - /login: All authenticated users get redirected to their dashboard
 * - /register: Only admins/superadmins can access; others get redirected
 */
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  if (!user) {
    return children; // No authentication - allow access to login/register
  }

  const role = user.role?.toLowerCase() || 'student';
  const isAdmin = role === 'admin' || role === 'superadmin';
  const isLoginPath = location.pathname === '/login';
  const isRegisterPath = location.pathname === '/register';

  // LOGIN PAGE: Redirect ALL authenticated users (including admins) to their dashboard
  if (isLoginPath) {
    const targetPath = isAdmin ? '/admin' : '/dashboard';
    return <Navigate to={targetPath} />;
  }

  // REGISTER PAGE: Only allow admins to create new accounts; redirect others
  if (isRegisterPath) {
    if (isAdmin) {
      return children; // Admin can access register to create new accounts
    }
    // Non-admins get redirected to their dashboard
    return <Navigate to={role === 'admin' || role === 'superadmin' ? '/admin' : '/dashboard'} />;
  }

  // Fallback: redirect to dashboard
  return <Navigate to={role === 'admin' || role === 'superadmin' ? '/admin' : '/dashboard'} />;
};

/**
 * Admin Route Component
 * Allows ONLY admins/superadmins to access /admin path
 * Students trying to access /admin get redirected to /dashboard
 * 
 * IMPORTANT: This route does NOT redirect based on current location.
 * It only checks the user's role and allows/denies access.
 */
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Normalize role to lowercase for comparison
  const role = (user.role || '').toLowerCase().trim();
  
  // Only allow admins/superadmins
  if (role === 'admin' || role === 'superadmin') {
    return children;
  }
  
  // Non-admins get redirected to their dashboard
  console.warn(`⚠️ User with role '${role}' attempted to access /admin. Redirecting to /dashboard`);
  return <Navigate to="/dashboard" replace />;
};

/**
 * User Route Component
 * Allows ONLY students/non-admins to access user pages
 * Admins trying to access /dashboard get redirected to /admin
 * 
 * IMPORTANT: This route does NOT redirect based on current location.
 * It only checks the user's role and allows/denies access.
 */
const UserRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Normalize role to lowercase for comparison
  const role = (user.role || '').toLowerCase().trim();
  
  // Block admins from accessing user pages
  if (role === 'admin' || role === 'superadmin') {
    console.warn(`⚠️ User with role '${role}' attempted to access ${location.pathname}. Redirecting to /admin`);
    return <Navigate to="/admin" replace />;
  }
  
  // Allow students to access user pages
  return children;
};

function App() {
  return (
    <Router>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
          {/* Public Routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />

          {/* Protected Routes - Wrapped in Layout */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<RoleRedirect />} />
            <Route
              path="dashboard"
              element={
                <UserRoute>
                  <Dashboard />
                </UserRoute>
              }
            />
            <Route
              path="profile"
              element={
                <UserRoute>
                  <StudentProfile />
                </UserRoute>
              }
            />
            <Route
              path="admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
            <Route
              path="customers"
              element={
                <UserRoute>
                  <CustomerList />
                </UserRoute>
              }
            />
            <Route
              path="customers/add"
              element={
                <UserRoute>
                  <AddCustomer />
                </UserRoute>
              }
            />
            <Route
              path="customers/edit/:id"
              element={
                <UserRoute>
                  <EditCustomer />
                </UserRoute>
              }
            />
            <Route
              path="customers/view/:id"
              element={
                <UserRoute>
                  <ViewCustomer />
                </UserRoute>
              }
            />
            <Route
              path="complaints"
              element={
                <UserRoute>
                  <ComplaintList />
                </UserRoute>
              }
            />
            <Route
              path="complaints/add"
              element={
                <UserRoute>
                  <AddComplaint />
                </UserRoute>
              }
            />
            <Route
              path="complaints/edit/:id"
              element={
                <UserRoute>
                  <EditComplaint />
                </UserRoute>
              }
            />
            <Route
              path="complaints/view/:id"
              element={
                <UserRoute>
                  <ViewComplaint />
                </UserRoute>
              }
            />
          </Route>

          {/* Fallback Route */}
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}

export default App;
