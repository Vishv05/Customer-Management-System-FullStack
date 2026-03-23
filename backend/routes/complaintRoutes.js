// ============================================
// COMPLAINT ROUTES
// ============================================
// API endpoints for complaint management

const express = require('express');
const router = express.Router();
const {
  getComplaints,
  getComplaintStats,
  getComplaint,
  createComplaint,
  updateComplaint,
  deleteComplaint,
  assignComplaint,
  getMyAssignedComplaints,
  addAdminNotes,
} = require('../controllers/complaintController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(protect);

// Statistics route (must come before /:id)
router.get('/stats', getComplaintStats);

// Get my assigned complaints
router.get('/assigned/me', getMyAssignedComplaints);

// Main routes
router.route('/')
  .get(getComplaints)
  .post(createComplaint);

router.route('/:id')
  .get(getComplaint)
  .put(updateComplaint)
  .delete(deleteComplaint);

// Assign complaint (Admin only)
router.patch('/:id/assign', authorizeRoles('admin', 'superadmin'), assignComplaint);

// Add admin notes (Admin only)
router.patch('/:id/notes', authorizeRoles('admin', 'superadmin'), addAdminNotes);

module.exports = router;

