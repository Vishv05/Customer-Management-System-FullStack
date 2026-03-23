// ============================================
// API SERVICE LAYER
// ============================================
// Centralized API calls using Axios

import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request Interceptor
 * Automatically add JWT token to all requests
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handle errors globally
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear storage and redirect to login
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============================================
// AUTH API CALLS
// ============================================

/**
 * Register new user
 */
export const register = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data;
};

/**
 * Login user
 */
export const login = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data;
};

/**
 * Get current user
 */
export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

// ============================================
// CUSTOMER API CALLS
// ============================================

/**
 * Get all customers with filters
 * @param {object} params - Query parameters (search, status, page, limit)
 */
export const getCustomers = async (params = {}) => {
  const response = await api.get('/customers', { params });
  return response.data;
};

/**
 * Get customer statistics for dashboard
 */
export const getCustomerStats = async () => {
  const response = await api.get('/customers/stats');
  return response.data;
};

/**
 * Get single customer by ID
 */
export const getCustomerById = async (id) => {
  const response = await api.get(`/customers/${id}`);
  return response.data;
};

/**
 * Create new customer
 */
export const createCustomer = async (customerData) => {
  const response = await api.post('/customers', customerData);
  return response.data;
};

/**
 * Update customer
 */
export const updateCustomer = async (id, customerData) => {
  const response = await api.put(`/customers/${id}`, customerData);
  return response.data;
};

/**
 * Delete customer
 */
export const deleteCustomer = async (id) => {
  const response = await api.delete(`/customers/${id}`);
  return response.data;
};

// ============================================
// COMPLAINT API CALLS
// ============================================

/**
 * Get all complaints with filters
 * @param {object} params - Query parameters (search, status, priority, category, page, limit)
 */
export const getComplaints = async (params = {}) => {
  const response = await api.get('/complaints', { params });
  return response.data;
};

/**
 * Get complaint statistics for dashboard
 */
export const getComplaintStats = async () => {
  const response = await api.get('/complaints/stats');
  return response.data;
};

/**
 * Get single complaint by ID
 */
export const getComplaint = async (id) => {
  const response = await api.get(`/complaints/${id}`);
  return response.data;
};

/**
 * Create new complaint
 */
export const createComplaint = async (complaintData) => {
  const response = await api.post('/complaints', complaintData);
  return response.data;
};

/**
 * Update complaint
 */
export const updateComplaint = async (id, complaintData) => {
  const response = await api.put(`/complaints/${id}`, complaintData);
  return response.data;
};

/**
 * Delete complaint
 */
export const deleteComplaint = async (id) => {
  const response = await api.delete(`/complaints/${id}`);
  return response.data;
};

// ============================================
// USER MANAGEMENT API CALLS (ADMIN)
// ============================================

/**
 * Get all users with search and pagination (Admin only)
 * @param {object} params - Query parameters (search, page, limit)
 */
export const getAllUsers = async (params = {}) => {
  const response = await api.get('/auth/users', { params });
  return response.data;
};

/**
 * Delete a user by ID (Admin only)
 */
export const deleteUserById = async (id) => {
  const response = await api.delete(`/auth/users/${id}`);
  return response.data;
};

/**
 * Update user role (Admin only)
 */
export const updateUserRole = async (id, role) => {
  const response = await api.patch(`/auth/users/${id}/role`, { role });
  return response.data;
};

/**
 * Get admin dashboard summary (Admin only)
 */
export const getAdminSummary = async () => {
  const response = await api.get('/auth/admin/summary');
  return response.data;
};

// ============================================
// NOTIFICATION API CALLS
// ============================================

/**
 * Get all notifications for current user
 */
export const getNotifications = async (params = {}) => {
  const response = await api.get('/notifications', { params });
  return response.data;
};

/**
 * Get unread notification count
 */
export const getUnreadNotificationCount = async () => {
  const response = await api.get('/notifications/unread/count');
  return response.data;
};

/**
 * Mark notification as read
 */
export const markNotificationAsRead = async (id) => {
  const response = await api.patch(`/notifications/${id}/read`);
  return response.data;
};

/**
 * Mark all notifications as read
 */
export const markAllNotificationsAsRead = async () => {
  const response = await api.patch('/notifications/read-all');
  return response.data;
};

/**
 * Delete notification
 */
export const deleteNotification = async (id) => {
  const response = await api.delete(`/notifications/${id}`);
  return response.data;
};

// ============================================
// COMPLAINT ASSIGNMENT API CALLS
// ============================================

/**
 * Assign complaint to a user
 */
export const assignComplaint = async (complaintId, assignedToId) => {
  const response = await api.patch(`/complaints/${complaintId}/assign`, { assignedToId });
  return response.data;
};

/**
 * Get complaints assigned to current user
 */
export const getMyAssignedComplaints = async () => {
  const response = await api.get('/complaints/assigned/me');
  return response.data;
};

/**
 * Add admin notes to complaint (Admin only)
 */
export const addAdminNotes = async (complaintId, adminNotes) => {
  const response = await api.patch(`/complaints/${complaintId}/notes`, { adminNotes });
  return response.data;
};

export default api;
