// ============================================
// AUTHENTICATION ROUTES
// ============================================
// Routes for user registration and login

const express = require('express');
const router = express.Router();
const { register, login, getMe, getAllUsers, deleteUser, getAdminSummary, updateUserRole } = require('../controllers/authController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

/**
 * @route   POST /api/auth/register
 * @desc    Register new admin user
 * @access  Public
 */
router.post('/register', register);

/**
 * @route   POST /api/auth/login
 * @desc    Login user and get JWT token
 * @access  Public
 */
router.post('/login', login);

/**
 * @route   GET /api/auth/me
 * @desc    Get current logged-in user
 * @access  Private (requires JWT token)
 */
router.get('/me', protect, getMe);

/**
 * @route   GET /api/auth/users
 * @desc    Get all users (Admin only)
 * @access  Private (requires JWT token)
 */
router.get('/users', protect, authorizeRoles('admin', 'superadmin'), getAllUsers);

/**
 * @route   DELETE /api/auth/users/:id
 * @desc    Delete a user (Admin only)
 * @access  Private (requires JWT token)
 */
router.delete('/users/:id', protect, authorizeRoles('admin', 'superadmin'), deleteUser);

/**
 * @route   PATCH /api/auth/users/:id/role
 * @desc    Update user role (Admin only)
 * @access  Private (requires JWT token)
 */
router.patch('/users/:id/role', protect, authorizeRoles('admin', 'superadmin'), updateUserRole);

/**
 * @route   GET /api/auth/admin/summary
 * @desc    Admin dashboard summary
 * @access  Private (admin only)
 */
router.get('/admin/summary', protect, authorizeRoles('admin', 'superadmin'), getAdminSummary);

module.exports = router;
