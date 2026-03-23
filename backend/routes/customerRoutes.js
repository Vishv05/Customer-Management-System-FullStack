// ============================================
// CUSTOMER ROUTES
// ============================================
// Routes for customer CRUD operations

const express = require('express');
const router = express.Router();
const {
  getAllCustomers,
  getCustomerStats,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer
} = require('../controllers/customerController');
const { protect } = require('../middleware/authMiddleware');

// Apply authentication middleware to all customer routes
// All routes below require valid JWT token
router.use(protect);

/**
 * @route   GET /api/customers/stats
 * @desc    Get customer statistics (dashboard)
 * @access  Private
 */
router.get('/stats', getCustomerStats);

/**
 * @route   GET /api/customers
 * @desc    Get all customers (with search, filter, pagination)
 * @access  Private
 */
router.get('/', getAllCustomers);

/**
 * @route   GET /api/customers/:id
 * @desc    Get single customer by ID
 * @access  Private
 */
router.get('/:id', getCustomerById);

/**
 * @route   POST /api/customers
 * @desc    Create new customer
 * @access  Private
 */
router.post('/', createCustomer);

/**
 * @route   PUT /api/customers/:id
 * @desc    Update customer
 * @access  Private
 */
router.put('/:id', updateCustomer);

/**
 * @route   DELETE /api/customers/:id
 * @desc    Soft delete customer
 * @access  Private
 */
router.delete('/:id', deleteCustomer);

module.exports = router;
