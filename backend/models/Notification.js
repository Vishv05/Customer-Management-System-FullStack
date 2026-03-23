// ============================================
// NOTIFICATION MODEL
// ============================================
// Mongoose schema for user notifications

const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    // Notification Details
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: [
        'complaint_created',
        'complaint_assigned',
        'complaint_updated',
        'complaint_status_changed',
        'complaint_resolved',
        'user_registered',
        'message',
        'alert'
      ],
      required: true,
    },
    title: {
      type: String,
      required: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    message: {
      type: String,
      required: true,
      maxlength: [500, 'Message cannot exceed 500 characters'],
    },
    
    // Reference to related data
    relatedComplaintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      default: null,
    },
    relatedUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    
    // Status
    isRead: {
      type: Boolean,
      default: false,
    },
    readAt: {
      type: Date,
      default: null,
    },
    
    // User metadata  
    userName: String,
    userEmail: String,
    actionType: String, // e.g., "viewed_dashboard", "created_complaint", "updated_profile"
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, isRead: 1 });

module.exports = mongoose.model('Notification', notificationSchema);
