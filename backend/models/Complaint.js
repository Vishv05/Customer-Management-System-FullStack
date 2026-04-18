// ============================================
// COMPLAINT MODEL
// ============================================
// Mongoose schema for complaint management

const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema(
  {
    // Complaint Details
    title: {
      type: String,
      required: [true, 'Please provide complaint title'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide complaint description'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Please select complaint category'],
      enum: ['Product', 'Service', 'Billing', 'Technical', 'Delivery', 'Other'],
      default: 'Other',
    },
    platform: {
      type: String,
      required: [true, 'Please select platform'],
      enum: [
        'Amazon',
        'Flipkart',
        'Meesho',
        'Myntra',
        'Ebay',
        'Croma',
        'Vijay Sales',
        'Reliance Digital',
        'Snapdeal',
        'Shopclues',
        'Paytm Mall',
        'Tata Cliq',
        'Ajio',
        'Nykaa',
        'BigBasket',
        'Swiggy',
        'Zomato',
        'Blinkit',
        'Zepto',
        'Dunzo',
        'Other'
      ],
      default: 'Other',
    },
    priority: {
      type: String,
      required: [true, 'Please select priority'],
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Open', 'In Progress', 'Resolved', 'Rejected', 'Closed'],
      default: 'Open',
    },
    
    // Customer Information
    customerName: {
      type: String,
      required: [true, 'Please provide customer name'],
      trim: true,
    },
    customerEmail: {
      type: String,
      required: [true, 'Please provide customer email'],
      trim: true,
      lowercase: true,
    },
    customerPhone: {
      type: String,
      trim: true,
    },
    
    // Resolution Details
    resolution: {
      type: String,
      trim: true,
    },
    resolvedAt: {
      type: Date,
    },
    
    // Admin Notes (Internal - not visible to customer)
    adminNotes: {
      type: String,
      trim: true,
      default: null,
    },
    
    // Soft Delete
    isDeleted: {
      type: Boolean,
      default: false,
    },
    
    // Reference to user who created the complaint
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    // Complaint Assignment
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    assignedAt: {
      type: Date,
      default: null,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
  }
);

// Index for better search performance
complaintSchema.index({ title: 'text', description: 'text', customerName: 'text' });
complaintSchema.index({ status: 1, priority: 1 });

module.exports = mongoose.model('Complaint', complaintSchema);
