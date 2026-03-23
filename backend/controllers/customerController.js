// ============================================
// CUSTOMER CONTROLLER
// ============================================
// Handles all customer CRUD operations

const Customer = require('../models/Customer');

/**
 * @route   GET /api/customers
 * @desc    Get all customers with search, filter, sort, pagination
 * @access  Private
 */
exports.getAllCustomers = async (req, res) => {
  try {
    // Extract query parameters
    const {
      search = '',
      status = '',
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build query object
    const query = { isDeleted: false };

    // Add search filter (name or email)
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Add status filter
    if (status && (status === 'Active' || status === 'Inactive')) {
      query.status = status;
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

    // Execute query
    const customers = await Customer.find(query)
      .sort(sortOptions)
      .limit(parseInt(limit))
      .skip(skip)
      .populate('createdBy', 'name email');

    // Get total count for pagination
    const total = await Customer.countDocuments(query);

    // Send response
    res.status(200).json({
      success: true,
      count: customers.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: customers
    });
  } catch (error) {
    console.error('Get Customers Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching customers',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/customers/stats
 * @desc    Get customer statistics for dashboard
 * @access  Private
 */
exports.getCustomerStats = async (req, res) => {
  try {
    // Get statistics using model static method
    const stats = await Customer.getStats();

    // Get recently added customers
    const recentCustomers = await Customer.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email status createdAt');

    res.status(200).json({
      success: true,
      data: {
        stats,
        recentCustomers
      }
    });
  } catch (error) {
    console.error('Get Stats Error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message
    });
  }
};

/**
 * @route   GET /api/customers/:id
 * @desc    Get single customer by ID
 * @access  Private
 */
exports.getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    res.status(200).json({
      success: true,
      data: customer
    });
  } catch (error) {
    console.error('Get Customer Error:', error);
    
    // Handle invalid ObjectId
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error fetching customer',
      error: error.message
    });
  }
};

/**
 * @route   POST /api/customers
 * @desc    Create new customer
 * @access  Private
 */
exports.createCustomer = async (req, res) => {
  try {
    const { name, email, phone, address, status } = req.body;

    // Validation: Check required fields
    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and phone number'
      });
    }

    // Check if customer with email already exists
    const existingCustomer = await Customer.findOne({ email, isDeleted: false });
    if (existingCustomer) {
      return res.status(400).json({
        success: false,
        message: 'Customer with this email already exists'
      });
    }

    // Create customer
    const customer = await Customer.create({
      name,
      email,
      phone,
      address,
      status: status || 'Active',
      createdBy: req.user.id // From auth middleware
    });

    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: customer
    });
  } catch (error) {
    console.error('Create Customer Error:', error);

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating customer',
      error: error.message
    });
  }
};

/**
 * @route   PUT /api/customers/:id
 * @desc    Update customer
 * @access  Private
 */
exports.updateCustomer = async (req, res) => {
  try {
    const { name, email, phone, address, status } = req.body;

    // Find customer
    let customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Check if email is being changed to an existing email
    if (email && email !== customer.email) {
      const existingCustomer = await Customer.findOne({ 
        email, 
        isDeleted: false,
        _id: { $ne: req.params.id }
      });
      
      if (existingCustomer) {
        return res.status(400).json({
          success: false,
          message: 'Email already exists for another customer'
        });
      }
    }

    // Update customer
    customer = await Customer.findByIdAndUpdate(
      req.params.id,
      { name, email, phone, address, status },
      {
        new: true, // Return updated document
        runValidators: true // Run schema validators
      }
    );

    res.status(200).json({
      success: true,
      message: 'Customer updated successfully',
      data: customer
    });
  } catch (error) {
    console.error('Update Customer Error:', error);

    // Handle validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', ')
      });
    }

    // Handle invalid ObjectId
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error updating customer',
      error: error.message
    });
  }
};

/**
 * @route   DELETE /api/customers/:id
 * @desc    Soft delete customer (mark as deleted)
 * @access  Private
 */
exports.deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    // Soft delete - mark as deleted instead of removing
    customer.isDeleted = true;
    await customer.save();

    res.status(200).json({
      success: true,
      message: 'Customer deleted successfully'
    });
  } catch (error) {
    console.error('Delete Customer Error:', error);

    // Handle invalid ObjectId
    if (error.kind === 'ObjectId') {
      return res.status(404).json({
        success: false,
        message: 'Customer not found'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error deleting customer',
      error: error.message
    });
  }
};
