// ============================================
// COMPLAINT CONTROLLER
// ============================================
// Business logic for complaint CRUD operations

const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const User = require('../models/User');

/**
 * @desc    Get all complaints with search and filters
 * @route   GET /api/complaints
 * @access  Private
 */
exports.getComplaints = async (req, res) => {
  try {
    const { search, status, priority, category, page = 1, limit = 10 } = req.query;

    // Build query
    const query = { isDeleted: false };

    // Search by title, description, or customer name
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } },
        { customerEmail: { $regex: search, $options: 'i' } },
      ];
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by priority
    if (priority) {
      query.priority = priority;
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Execute query
    const complaints = await Complaint.find(query)
      .sort({ createdAt: -1 })
      .limit(limitNum)
      .skip(skip)
      .populate('createdBy', 'name email');

    // Get total count
    const total = await Complaint.countDocuments(query);

    res.status(200).json({
      success: true,
      count: complaints.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      data: complaints,
    });
  } catch (error) {
    console.error('Get complaints error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching complaints',
      error: error.message,
    });
  }
};

/**
 * @desc    Get complaint statistics
 * @route   GET /api/complaints/stats
 * @access  Private
 */
exports.getComplaintStats = async (req, res) => {
  try {
    const stats = {
      total: await Complaint.countDocuments({ isDeleted: false }),
      open: await Complaint.countDocuments({ status: 'Open', isDeleted: false }),
      inProgress: await Complaint.countDocuments({ status: 'In Progress', isDeleted: false }),
      resolved: await Complaint.countDocuments({ status: 'Resolved', isDeleted: false }),
      rejected: await Complaint.countDocuments({ status: 'Rejected', isDeleted: false }),
      closed: await Complaint.countDocuments({ status: 'Closed', isDeleted: false }),
      critical: await Complaint.countDocuments({ priority: 'Critical', isDeleted: false }),
    };

    // Get recent complaints
    const recentComplaints = await Complaint.find({ isDeleted: false })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title customerName status priority createdAt');

    res.status(200).json({
      success: true,
      data: {
        stats,
        recentComplaints,
      },
    });
  } catch (error) {
    console.error('Get complaint stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching complaint statistics',
      error: error.message,
    });
  }
};

/**
 * @desc    Get single complaint by ID
 * @route   GET /api/complaints/:id
 * @access  Private
 */
exports.getComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('createdBy', 'name email');

    if (!complaint || complaint.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    res.status(200).json({
      success: true,
      data: complaint,
    });
  } catch (error) {
    console.error('Get complaint error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching complaint',
      error: error.message,
    });
  }
};

/**
 * @desc    Create new complaint
 * @route   POST /api/complaints
 * @access  Private
 */
exports.createComplaint = async (req, res) => {
  try {
    // Add user ID to request body
    req.body.createdBy = req.user.id;

    const complaint = await Complaint.create(req.body);

    // Notify all admins/superadmins that a new complaint was created.
    const admins = await User.find({ role: { $in: ['admin', 'superadmin'] } }).select('_id');
    if (admins.length > 0) {
      const adminNotifications = admins.map((adminUser) => ({
        userId: adminUser._id,
        type: 'complaint_created',
        title: 'New Complaint Submitted',
        message: `${complaint.customerName} submitted a complaint: "${complaint.title}"`,
        relatedComplaintId: complaint._id,
        relatedUserId: req.user.id,
        userName: complaint.customerName,
        userEmail: complaint.customerEmail,
        actionType: 'complaint_created',
      }));

      await Notification.insertMany(adminNotifications);
    }

    res.status(201).json({
      success: true,
      message: 'Complaint created successfully',
      data: complaint,
    });
  } catch (error) {
    console.error('Create complaint error:', error);
    res.status(400).json({
      success: false,
      message: 'Error creating complaint',
      error: error.message,
    });
  }
};

/**
 * @desc    Update complaint
 * @route   PUT /api/complaints/:id
 * @access  Private
 */
exports.updateComplaint = async (req, res) => {
  try {
    let complaint = await Complaint.findById(req.params.id).populate('createdBy', 'name email');

    if (!complaint || complaint.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    // Check if status is being changed
    const oldStatus = complaint.status;
    const newStatus = req.body.status;
    const statusChanged = newStatus && oldStatus !== newStatus;

    // If status changes to a terminal state, set resolvedAt. Re-opening clears it.
    if (['Resolved', 'Rejected', 'Closed'].includes(req.body.status) &&
        !['Resolved', 'Rejected', 'Closed'].includes(complaint.status)) {
      req.body.resolvedAt = new Date();
    } else if (['Open', 'In Progress'].includes(req.body.status)) {
      req.body.resolvedAt = null;
    }

    complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    ).populate('createdBy', 'name email');

    // Send notification if status changed
    if (statusChanged && complaint.createdBy) {
      try {
        await Notification.create({
          userId: complaint.createdBy._id,
          type: 'complaint_status_changed',
          title: 'Complaint Status Updated',
          message: `Your complaint "${complaint.title}" status has been changed from "${oldStatus}" to "${newStatus}"`,
          relatedComplaintId: complaint._id,
          userName: complaint.createdBy.name,
          userEmail: complaint.createdBy.email,
          actionType: 'status_changed',
        });
        console.log(`✅ Notification sent: Complaint ${complaint._id} status changed from ${oldStatus} to ${newStatus}`);
      } catch (notifError) {
        console.error('Error creating notification:', notifError);
        // Don't fail the update if notification fails
      }
    }

    res.status(200).json({
      success: true,
      message: 'Complaint updated successfully',
      data: complaint,
    });
  } catch (error) {
    console.error('Update complaint error:', error);
    res.status(400).json({
      success: false,
      message: 'Error updating complaint',
      error: error.message,
    });
  }
};

/**
 * @desc    Delete complaint (soft delete)
 * @route   DELETE /api/complaints/:id
 * @access  Private
 */
exports.deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint || complaint.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    complaint.isDeleted = true;
    await complaint.save();

    res.status(200).json({
      success: true,
      message: 'Complaint deleted successfully',
    });
  } catch (error) {
    console.error('Delete complaint error:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting complaint',
      error: error.message,
    });
  }
};
/**
 * @desc    Assign complaint to admin/user
 * @route   PATCH /api/complaints/:id/assign
 * @access  Private/Admin
 */
exports.assignComplaint = async (req, res) => {
  try {
    const { assignedToId } = req.body;

    if (!assignedToId) {
      return res.status(400).json({
        success: false,
        message: 'Please provide user ID to assign complaint',
      });
    }

    // Verify assigned user exists
    const assignedUser = await User.findById(assignedToId);
    if (!assignedUser) {
      return res.status(404).json({
        success: false,
        message: 'User to assign not found',
      });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      {
        assignedTo: assignedToId,
        assignedAt: new Date(),
        assignedBy: req.user.id,
      },
      {
        new: true,
        runValidators: true,
      }
    ).populate('assignedTo', 'name email').populate('createdBy', 'name email');

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    // Create notification for the complaint owner
    await Notification.create({
      userId: complaint.createdBy._id,
      type: 'complaint_assigned',
      title: 'Complaint Assigned',
      message: `Your complaint "${complaint.title}" has been assigned to ${assignedUser.name}`,
      relatedComplaintId: complaint._id,
      relatedUserId: assignedToId,
      userName: complaint.createdBy.name,
      userEmail: complaint.createdBy.email,
      actionType: 'complaint_assigned',
    });

    res.status(200).json({
      success: true,
      message: 'Complaint assigned successfully',
      data: complaint,
    });
  } catch (error) {
    console.error('Assign complaint error:', error);
    res.status(400).json({
      success: false,
      message: 'Error assigning complaint',
      error: error.message,
    });
  }
};

/**
 * @desc    Get complaints assigned to logged-in user
 * @route   GET /api/complaints/assigned/me
 * @access  Private
 */
exports.getMyAssignedComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      assignedTo: req.user.id,
      isDeleted: false,
    })
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    console.error('Get assigned complaints error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching assigned complaints',
      error: error.message,
    });
  }
};

/**
 * @desc    Add/Update admin notes on complaint (Admin only)
 * @route   PATCH /api/complaints/:id/notes
 * @access  Private/Admin
 */
exports.addAdminNotes = async (req, res) => {
  try {
    const { adminNotes } = req.body;

    if (!adminNotes || adminNotes.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Please provide admin notes',
      });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { adminNotes: adminNotes.trim() },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    if (!complaint || complaint.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Admin notes added successfully',
      data: complaint,
    });
  } catch (error) {
    console.error('Add admin notes error:', error);
    res.status(400).json({
      success: false,
      message: 'Error adding admin notes',
      error: error.message,
    });
  }
};