// ============================================
// AUTHENTICATION CONTROLLER
// ============================================
// Handles user registration and login logic

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Customer = require('../models/Customer');
const Complaint = require('../models/Complaint');

/**
 * Generate JWT Token
 * @param {string} userId - MongoDB user ID
 * @returns {string} - Signed JWT token
 */
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const normalizedName = String(name || '').trim();
    const normalizedEmail = String(email || '').trim().toLowerCase();

    // Validation: Check if all fields are provided
    if (!normalizedName || !normalizedEmail || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // Validate role (default to student if not provided)
    const allowedRoles = ['admin', 'student'];
    const normalizedRole = role ? role.toLowerCase() : 'student';

    if (!allowedRoles.includes(normalizedRole)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role selected'
      });
    }

    // Create new user (password will be hashed by pre-save middleware)
    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password,
      role: normalizedRole
    });

    // Update last login timestamp
    await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });

    // Generate JWT token
    const token = generateToken(user._id);

    // Use toJSON method to properly exclude password and format user object
    const userResponse = user.toJSON();

    // Send response (password excluded by toJSON method)
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: userResponse,
        token
      }
    });
  } catch (error) {
    console.error('Registration Error:', error);

    if (error?.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    if (error?.name === 'ValidationError') {
      const firstError = Object.values(error.errors || {})[0];
      return res.status(400).json({
        success: false,
        message: firstError?.message || 'Invalid registration details'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error registering user',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/auth/admin/summary
 * @desc    Get admin dashboard summary data
 * @access  Private (admin only)
 */
exports.getAdminSummary = async (req, res) => {
  try {
    const [
      customerStats,
      complaintStats,
      totalUsers,
      totalAdmins,
      totalStudents,
      recentRegistrations,
      recentLogins
    ] = await Promise.all([
      Customer.getStats(),
      (async () => ({
        total: await Complaint.countDocuments({ isDeleted: false }),
        open: await Complaint.countDocuments({ status: 'Open', isDeleted: false }),
        inProgress: await Complaint.countDocuments({ status: 'In Progress', isDeleted: false }),
        resolved: await Complaint.countDocuments({ status: 'Resolved', isDeleted: false }),
        rejected: await Complaint.countDocuments({ status: 'Rejected', isDeleted: false }),
        closed: await Complaint.countDocuments({ status: 'Closed', isDeleted: false }),
        critical: await Complaint.countDocuments({ priority: 'Critical', isDeleted: false })
      }))(),
      User.countDocuments(),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ role: 'student' }),
      User.find({})
        .sort({ createdAt: -1 })
        .limit(5)
        .select('name email role createdAt'),
      User.find({ lastLogin: { $ne: null } })
        .sort({ lastLogin: -1 })
        .limit(5)
        .select('name email role lastLogin')
    ]);

    const recentCustomers = await Customer.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email status createdAt');

    const recentComplaints = await Complaint.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title customerName status priority createdAt');

    const userStats = {
      totalUsers,
      totalAdmins,
      totalStudents,
      newUsersThisMonth: await User.countDocuments({
        createdAt: { $gte: new Date(new Date().setDate(1)) }
      })
    };

    res.status(200).json({
      success: true,
      data: {
        userStats,
        customerStats,
        complaintStats,
        recentRegistrations,
        recentLogins,
        recentCustomers,
        recentComplaints
      }
    });
  } catch (error) {
    console.error('Get Admin Summary Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching admin summary',
      error: error.message
    });
  }
};

/**
 * @route   PATCH /api/auth/users/:id/role
 * @desc    Update user role (Admin only)
 * @access  Private (admin only)
 */
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const allowedRoles = ['admin', 'student'];
    const normalizedRole = role ? role.toLowerCase() : '';

    if (!allowedRoles.includes(normalizedRole)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role selected'
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role === 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Cannot modify superadmin role'
      });
    }

    if (user._id.toString() === req.user.id && normalizedRole !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'You cannot remove your own admin access'
      });
    }

    user.role = normalizedRole;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User role updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Update User Role Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating user role',
      error: error.message
    });
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Login user and return JWT token
 * @access  Public
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation: Check if email and password are provided
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Find user by email and include password field
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if password matches
    const isPasswordCorrect = await user.comparePassword(password);
    
    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Update last login
    await User.findByIdAndUpdate(user._id, { lastLogin: new Date() });

    // Generate JWT token
    const token = generateToken(user._id);

    // Use toJSON method to properly exclude password and format user object
    const userResponse = user.toJSON();

    // Send response
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: userResponse,
        token
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging in',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/auth/me
 * @desc    Get current logged-in user
 * @access  Private (requires authentication)
 */
exports.getMe = async (req, res) => {
  try {
    // req.user is set by auth middleware
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get User Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching user data',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/auth/users
 * @desc    Get all registered users (Admin only)
 * @access  Private (requires authentication)
 */
exports.getAllUsers = async (req, res) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;

    // Build search query
    const searchQuery = search
      ? {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } }
          ]
        }
      : {};

    // Get total count for pagination
    const total = await User.countDocuments(searchQuery);

    // Get paginated users
    const users = await User.find(searchQuery)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    // Get user statistics
    const stats = {
      totalUsers: await User.countDocuments(),
      newUsersThisMonth: await User.countDocuments({
        createdAt: {
          $gte: new Date(new Date().setDate(1))
        }
      })
    };

    res.status(200).json({
      success: true,
      data: {
        users,
        stats,
        pagination: {
          total,
          pages: Math.ceil(total / limit),
          currentPage: page,
          limit
        }
      }
    });
  } catch (error) {
    console.error('Get All Users Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message
    });
  }
};

/**
 * @route   DELETE /api/auth/users/:id
 * @desc    Delete a user (Admin only)
 * @access  Private (requires authentication)
 */
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndDelete(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      data: user
    });
  } catch (error) {
    console.error('Delete User Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
      error: error.message
    });
  }
};
