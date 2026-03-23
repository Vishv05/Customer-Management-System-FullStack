// ============================================
// CUSTOMER MODEL
// ============================================
// Mongoose schema for customer records

const mongoose = require('mongoose');

/**
 * Customer Schema Definition
 * Stores customer information with validation
 */
const customerSchema = new mongoose.Schema(
  {
    // Customer name
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },

    // Customer email
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address'
      ]
    },

    // Customer phone number
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [
        /^[0-9]{10}$/,
        'Please provide a valid 10-digit phone number'
      ]
    },

    // Customer address
    address: {
      type: String,
      trim: true,
      maxlength: [200, 'Address cannot exceed 200 characters']
    },

    // Customer status (Active/Inactive)
    status: {
      type: String,
      enum: {
        values: ['Active', 'Inactive'],
        message: 'Status must be either Active or Inactive'
      },
      default: 'Active'
    },

    // Soft delete flag
    // Instead of removing from database, we mark as deleted
    isDeleted: {
      type: Boolean,
      default: false
    },

    // Reference to the admin who created this customer
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    // Automatically add createdAt and updatedAt timestamps
    timestamps: true
  }
);

/**
 * Index for faster queries
 * Composite index on isDeleted and status for frequent filtering
 */
customerSchema.index({ isDeleted: 1, status: 1 });

/**
 * Text index for search functionality
 * Allows searching by name and email
 */
customerSchema.index({ name: 'text', email: 'text' });

/**
 * Pre-find middleware
 * Automatically exclude soft-deleted customers from queries
 */
customerSchema.pre(/^find/, function (next) {
  // Only apply if isDeleted filter is not explicitly set
  if (!this.getQuery().isDeleted) {
    this.where({ isDeleted: false });
  }
  next();
});

/**
 * Static method to get customer statistics
 * @returns {object} - Count of total, active, and inactive customers
 */
customerSchema.statics.getStats = async function () {
  const stats = await this.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);

  const total = stats.reduce((acc, curr) => acc + curr.count, 0);
  const active = stats.find(s => s._id === 'Active')?.count || 0;
  const inactive = stats.find(s => s._id === 'Inactive')?.count || 0;

  return {
    total,
    active,
    inactive
  };
};

module.exports = mongoose.model('Customer', customerSchema);
