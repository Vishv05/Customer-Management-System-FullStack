// ============================================
// ADMIN DASHBOARD - SYSTEM ADMINISTRATION PANEL
// ============================================
// Complete admin control center - NO customer/complaint features
// Focus: User management, system settings, security, analytics

import { useState, useEffect } from 'react';
import {
  getAllUsers,
  deleteUserById,
  updateUserRole,
  getAdminSummary,
  getComplaints,
  updateComplaint,
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  addAdminNotes
} from '../services/api';
import ConfirmModal from '../components/ConfirmModal';
import AnalyticsCharts from '../components/AnalyticsCharts';
import { exportComplaintsToCSV, exportCustomersToCSV } from '../utils/exportUtils';
import { useTheme } from '../context/ThemeContext';

const AdminDashboard = () => {
  const { isDarkMode } = useTheme();
  
  // Core data
  const [summary, setSummary] = useState({
    userStats: { totalUsers: 0, totalAdmins: 0, totalStudents: 0, newUsersThisMonth: 0 },
    customerStats: { total: 0, active: 0, inactive: 0 },
    complaintStats: { total: 0, open: 0, inProgress: 0, resolved: 0, closed: 0, critical: 0 },
    recentRegistrations: [],
    recentLogins: [],
  });
  const [users, setUsers] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Notifications (admin)
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [showNotificationDetailsModal, setShowNotificationDetailsModal] = useState(false);
  const [selectedNotificationStatus, setSelectedNotificationStatus] = useState('');
  const [updatingNotificationStatus, setUpdatingNotificationStatus] = useState(false);
  const [notificationStatusFeedback, setNotificationStatusFeedback] = useState('');
  
  // Admin Notes
  const [adminNotes, setAdminNotes] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  
  // Search & filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [sortBy, setSortBy] = useState('recent');
  
  // Complaints search & filters
  const [complaintSearchTerm, setComplaintSearchTerm] = useState('');
  const [complaintFilterStatus, setComplaintFilterStatus] = useState('all');
  const [complaintFilterPriority, setComplaintFilterPriority] = useState('all');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 8;
  
  // Modals
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showUserDetailsModal, setShowUserDetailsModal] = useState(false);
  const [showComplaintDetailsModal, setShowComplaintDetailsModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignToUserId, setAssignToUserId] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [roleUpdatingId, setRoleUpdatingId] = useState(null);
  const [updatingComplaintId, setUpdatingComplaintId] = useState(null);
  
  // Tabs
  const [activeTab, setActiveTab] = useState('users');
  
  // System metrics
  const [systemHealth] = useState({
    uptime: '99.8%',
    responseTime: '45ms',
    storageUsed: '2.4GB',
    dbSize: '156MB'
  });

  useEffect(() => {
    fetchAdminData();
    fetchNotifications();

    const interval = setInterval(() => {
      fetchUnreadCount();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await getNotifications({ limit: 20 });
      if (response?.success) {
        const notificationList = response.data || [];
        setNotifications(notificationList);
        setUnreadCount(notificationList.filter(n => !n.isRead).length);
      }
    } catch (err) {
      console.error('Error fetching admin notifications:', err);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await getUnreadNotificationCount();
      if (response?.success) {
        setUnreadCount(response.unreadCount || response.data?.count || 0);
      }
    } catch (err) {
      console.error('Error fetching unread notification count:', err);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      const response = await markNotificationAsRead(notificationId);
      if (response?.success) {
        setNotifications((prev) =>
          prev.map((n) =>
            n._id === notificationId ? { ...n, isRead: true, readAt: new Date() } : n
          )
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error marking admin notification as read:', err);
      return false;
    }
  };

  const handleNotificationClick = async (notification) => {
    let resolvedNotification = notification;

    if (!notification.isRead) {
      const marked = await handleMarkAsRead(notification._id);
      if (marked) {
        resolvedNotification = {
          ...notification,
          isRead: true,
          readAt: new Date().toISOString(),
        };
      }
    }

    setSelectedNotification(resolvedNotification);
    setSelectedNotificationStatus(notification.relatedComplaintId?.status || '');
    setNotificationStatusFeedback('');
    setShowNotificationDetailsModal(true);
  };

  const handleNotificationStatusUpdate = async () => {
    const relatedComplaintId = selectedNotification?.relatedComplaintId?._id || selectedNotification?.relatedComplaintId;

    if (!relatedComplaintId || !selectedNotificationStatus) return;

    try {
      setUpdatingNotificationStatus(true);
      setNotificationStatusFeedback('');

      const response = await updateComplaint(relatedComplaintId, { status: selectedNotificationStatus });

      if (response?.success) {
        const updatedStatus = response?.data?.status || selectedNotificationStatus;
        const baseRelatedComplaint =
          selectedNotification?.relatedComplaintId &&
          typeof selectedNotification.relatedComplaintId === 'object'
            ? selectedNotification.relatedComplaintId
            : { _id: relatedComplaintId };

        setComplaints((prev) =>
          prev.map((complaint) =>
            complaint._id === String(relatedComplaintId) || complaint._id === relatedComplaintId
              ? { ...complaint, status: updatedStatus }
              : complaint
          )
        );

        setNotifications((prev) =>
          prev.map((notification) =>
            notification._id === selectedNotification._id
              ? {
                  ...notification,
                  relatedComplaintId: {
                    ...(notification.relatedComplaintId && typeof notification.relatedComplaintId === 'object'
                      ? notification.relatedComplaintId
                      : { _id: relatedComplaintId }),
                    status: updatedStatus,
                  },
                }
              : notification
          )
        );

        setSelectedNotification((prev) => ({
          ...prev,
          relatedComplaintId: {
            ...baseRelatedComplaint,
            status: updatedStatus,
          },
        }));

        setSelectedNotificationStatus(updatedStatus);
        setNotificationStatusFeedback('Status updated successfully.');
      }
    } catch (err) {
      console.error('Error updating complaint status from notification:', err);
      const message = err?.response?.data?.message || err?.message || 'Failed to update status';
      setNotificationStatusFeedback(message);
    } finally {
      setUpdatingNotificationStatus(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const response = await markAllNotificationsAsRead();
      if (response?.success) {
        setNotifications((prev) =>
          prev.map((n) => ({ ...n, isRead: true, readAt: n.readAt || new Date() }))
        );
        setUnreadCount(0);
      }
    } catch (err) {
      console.error('Error marking all admin notifications as read:', err);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'complaint_created':
        return '✏️';
      case 'complaint_assigned':
        return '👤';
      case 'complaint_updated':
        return '🔄';
      case 'complaint_status_changed':
        return '✅';
      case 'complaint_resolved':
        return '🎉';
      case 'user_registered':
        return '👋';
      default:
        return '📢';
    }
  };

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setError('');

      const [summaryResult, usersResult, complaintsResult] = await Promise.allSettled([
        getAdminSummary(),
        getAllUsers({ limit: 1000 }),
        getComplaints({ limit: 1000 })
      ]);

      const errors = [];

      if (summaryResult.status === 'fulfilled') {
        const summaryRes = summaryResult.value;
        if (summaryRes?.success) {
          setSummary(summaryRes.data);
        } else {
          errors.push(summaryRes?.message || 'Admin summary request failed');
        }
      } else {
        errors.push(summaryResult.reason?.response?.data?.message || summaryResult.reason?.message || 'Admin summary request failed');
      }

      if (usersResult.status === 'fulfilled') {
        const usersRes = usersResult.value;
        if (usersRes?.success) {
          setUsers(usersRes.data.users || []);
        } else {
          errors.push(usersRes?.message || 'User list request failed');
        }
      } else {
        errors.push(usersResult.reason?.response?.data?.message || usersResult.reason?.message || 'User list request failed');
      }

      if (complaintsResult.status === 'fulfilled') {
        const complaintsRes = complaintsResult.value;
        if (complaintsRes?.success || complaintsRes?.data) {
          setComplaints(complaintsRes.data || []);
        } else {
          errors.push(complaintsRes?.message || 'Complaints list request failed');
        }
      } else {
        errors.push(complaintsResult.reason?.response?.data?.message || complaintsResult.reason?.message || 'Complaints list request failed');
      }

      if (errors.length > 0) {
        setError(`Failed to load admin data: ${errors.join(' | ')}`);
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load admin data');
      console.error('Admin data loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      setDeleting(true);
      const response = await deleteUserById(selectedUser._id);
      
      if (response.success) {
        setUsers(users.filter(u => u._id !== selectedUser._id));
        setShowDeleteModal(false);
        setSelectedUser(null);
      }
    } catch (err) {
      setError('Failed to delete user');
      console.error(err);
    } finally {
      setDeleting(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      setRoleUpdatingId(userId);
      const response = await updateUserRole(userId, newRole);
      
      if (response.success) {
        setUsers(users.map(u => 
          u._id === userId ? { ...u, role: newRole } : u
        ));
      }
    } catch (err) {
      setError('Failed to update user role');
      console.error(err);
    } finally {
      setRoleUpdatingId(null);
    }
  };

  const handleExportUsers = () => {
    const csv = [
      ['Name', 'Email', 'Role', 'Joined Date'],
      ...users.map(u => [
        u.name,
        u.email,
        u.role,
        new Date(u.createdAt).toLocaleDateString()
      ])
    ].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleViewUserDetails = (user) => {
    setSelectedUser(user);
    setShowUserDetailsModal(true);
  };

  const handleStatusChange = async (complaintId, newStatus) => {
    if (!newStatus) return;
    
    try {
      setUpdatingComplaintId(complaintId);
      
      const response = await updateComplaint(complaintId, { status: newStatus });
      
      if (response.success) {
        // Update local state
        setComplaints(prevComplaints =>
          prevComplaints.map(c =>
            c._id === complaintId ? { ...c, status: newStatus } : c
          )
        );
        
        // Show success message
        alert(`Complaint status updated to "${newStatus}". User will be notified.`);
      } else {
        throw new Error(response.message || 'Failed to update status');
      }
    } catch (error) {
      console.error('Error updating complaint status:', error);
      alert(`Error updating status: ${error.message || 'Please try again'}`);
    } finally {
      setUpdatingComplaintId(null);
    }
  };

  const handleSaveAdminNotes = async () => {
    if (!selectedComplaint || !adminNotes.trim()) {
      alert('Please enter some notes');
      return;
    }

    try {
      setSavingNotes(true);
      const response = await addAdminNotes(selectedComplaint._id, adminNotes);

      if (response.success) {
        setComplaints(prevComplaints =>
          prevComplaints.map(c =>
            c._id === selectedComplaint._id 
              ? { ...c, adminNotes: response.data.adminNotes }
              : c
          )
        );
        setSelectedComplaint({ ...selectedComplaint, adminNotes: response.data.adminNotes });
        alert('Admin notes saved successfully!');
      }
    } catch (error) {
      console.error('Error saving admin notes:', error);
      alert(`Error saving notes: ${error.message || 'Please try again'}`);
    } finally {
      setSavingNotes(false);
    }
  };

  // Filter and sort users
  const filteredUsers = users.filter(u => {
    const matchesSearch = u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         u.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  let sortedUsers = [...filteredUsers];
  if (sortBy === 'recent') {
    sortedUsers.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else if (sortBy === 'name') {
    sortedUsers.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === 'role') {
    sortedUsers.sort((a, b) => a.role.localeCompare(b.role));
  }

  const totalPages = Math.ceil(sortedUsers.length / ITEMS_PER_PAGE);
  const paginatedUsers = sortedUsers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading admin panel...</div>;
  }

  return (
    <div style={{ padding: '0', background: '#f5f7fa', minHeight: '100vh' }}>
      {/* ADMIN HEADER */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
        color: 'white',
        padding: '2.5rem 2rem',
        boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', fontWeight: '700', letterSpacing: '-0.5px' }}>
                🛡️ System Administration
              </h1>
              <p style={{ fontSize: '1rem', opacity: 0.95 }}>
                Complete control panel for user management & system configuration
              </p>
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{
                background: 'rgba(255,255,255,0.15)',
                padding: '0.8rem 1.2rem',
                borderRadius: '8px',
                backdropFilter: 'blur(10px)'
              }}>
                <div style={{ fontSize: '0.75rem', opacity: 0.9 }}>System Health</div>
                <div style={{ fontSize: '1.3rem', fontWeight: '700' }}>{systemHealth.uptime}</div>
              </div>
              <button
                onClick={fetchAdminData}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: 'white',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  transition: 'all 0.3s'
                }}
                onMouseOver={(e) => e.target.style.background = 'rgba(255,255,255,0.3)'}
                onMouseOut={(e) => e.target.style.background = 'rgba(255,255,255,0.2)'}
              >
                🔄 Refresh Data
              </button>
              <button
                onClick={() => {
                  const nextState = !showNotificationPanel;
                  setShowNotificationPanel(nextState);
                  if (nextState) {
                    fetchNotifications();
                  }
                }}
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: 'white',
                  width: '46px',
                  height: '46px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  fontSize: '1.2rem',
                  fontWeight: '700',
                  position: 'relative',
                  transition: 'all 0.3s',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseOver={(e) => e.target.style.background = 'rgba(255,255,255,0.3)'}
                onMouseOut={(e) => e.target.style.background = 'rgba(255,255,255,0.2)'}
                title="Notifications"
              >
                🔔
                {unreadCount > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '-6px',
                    right: '-6px',
                    background: '#ff3b30',
                    color: 'white',
                    borderRadius: '50%',
                    minWidth: '20px',
                    height: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.72rem',
                    padding: '0 4px',
                    border: '2px solid #2a5298'
                  }}>
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showNotificationPanel && (
        <div style={{
          position: 'fixed',
          top: '130px',
          right: '30px',
          width: '400px',
          maxHeight: '70vh',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 12px 35px rgba(0, 0, 0, 0.2)',
          zIndex: 1200,
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid #e6ebf1'
        }}>
          <div style={{
            padding: '1rem 1.2rem',
            borderBottom: '1px solid #eef2f7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ fontSize: '1.05rem', fontWeight: '700', color: '#1e3c72' }}>Admin Notifications</div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  style={{
                    border: 'none',
                    background: '#1e3c72',
                    color: 'white',
                    borderRadius: '6px',
                    padding: '0.4rem 0.7rem',
                    cursor: 'pointer',
                    fontSize: '0.78rem',
                    fontWeight: '600'
                  }}
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setShowNotificationPanel(false)}
                style={{
                  border: 'none',
                  background: '#eef2f7',
                  color: '#444',
                  borderRadius: '6px',
                  padding: '0.4rem 0.55rem',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: '700'
                }}
              >
                ✕
              </button>
            </div>
          </div>

          <div style={{ overflowY: 'auto', padding: '0.6rem' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#778' }}>
                No admin notifications yet.
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  onClick={() => handleNotificationClick(notification)}
                  style={{
                    borderRadius: '10px',
                    border: notification.isRead ? '1px solid #eceff4' : '2px solid #90caf9',
                    background: notification.isRead ? '#fafbfc' : '#eaf4ff',
                    padding: '0.8rem 0.9rem',
                    marginBottom: '0.6rem',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.7rem' }}>
                    <div style={{ fontWeight: notification.isRead ? '600' : '700', color: '#234' }}>
                      <span style={{ marginRight: '0.45rem' }}>{getNotificationIcon(notification.type)}</span>
                      {notification.title}
                    </div>
                    {!notification.isRead && (
                      <span style={{
                        background: '#1e88e5',
                        color: 'white',
                        borderRadius: '10px',
                        padding: '0.1rem 0.45rem',
                        fontSize: '0.7rem',
                        height: 'fit-content'
                      }}>
                        New
                      </span>
                    )}
                  </div>
                  <div style={{ marginTop: '0.35rem', fontSize: '0.87rem', color: '#4c5a6a', lineHeight: '1.4' }}>
                    {notification.message}
                  </div>
                  <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#7b8794' }}>
                    {formatDateTime(notification.createdAt)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {showNotificationDetailsModal && selectedNotification && (
        <div
          onClick={() => setShowNotificationDetailsModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(16, 24, 40, 0.5)',
            zIndex: 1300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '560px',
              background: 'white',
              borderRadius: '14px',
              boxShadow: '0 22px 45px rgba(0,0,0,0.25)',
              border: '1px solid #e8edf3'
            }}
          >
            <div style={{
              padding: '1rem 1.2rem',
              borderBottom: '1px solid #edf2f7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1e3c72' }}>
                Notification Details
              </div>
              <button
                onClick={() => setShowNotificationDetailsModal(false)}
                style={{
                  border: 'none',
                  background: '#eef2f7',
                  color: '#334155',
                  borderRadius: '6px',
                  padding: '0.35rem 0.6rem',
                  cursor: 'pointer',
                  fontWeight: 700
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '1rem 1.2rem 1.2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.7rem' }}>
                <span>{getNotificationIcon(selectedNotification.type)}</span>
                <div style={{ fontSize: '1.03rem', fontWeight: 700, color: '#1f2937' }}>
                  {selectedNotification.title}
                </div>
                <span style={{
                  marginLeft: 'auto',
                  padding: '0.2rem 0.55rem',
                  borderRadius: '999px',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  background: selectedNotification.isRead ? '#e8f5e9' : '#e3f2fd',
                  color: selectedNotification.isRead ? '#1b5e20' : '#0d47a1'
                }}>
                  {selectedNotification.isRead ? 'Read' : 'Unread'}
                </span>
              </div>

              <div style={{
                background: '#f8fafc',
                border: '1px solid #e6ecf2',
                borderRadius: '10px',
                padding: '0.85rem 0.9rem',
                color: '#334155',
                lineHeight: 1.5,
                marginBottom: '0.9rem'
              }}>
                {selectedNotification.message}
              </div>

              <div style={{ display: 'grid', gap: '0.45rem', fontSize: '0.85rem', color: '#526174' }}>
                <div>
                  <strong style={{ color: '#1f2937' }}>Type:</strong> {selectedNotification.type}
                </div>
                <div>
                  <strong style={{ color: '#1f2937' }}>Created:</strong> {formatDateTime(selectedNotification.createdAt)}
                </div>
                {selectedNotification.readAt && (
                  <div>
                    <strong style={{ color: '#1f2937' }}>Read At:</strong> {formatDateTime(selectedNotification.readAt)}
                  </div>
                )}
                {selectedNotification.actionType && (
                  <div>
                    <strong style={{ color: '#1f2937' }}>Action:</strong> {selectedNotification.actionType}
                  </div>
                )}
                {selectedNotification.relatedComplaintId && (
                  <div>
                    <strong style={{ color: '#1f2937' }}>Related Complaint:</strong> {selectedNotification.relatedComplaintId?.title || 'Complaint linked'}
                    {selectedNotification.relatedComplaintId?.status ? ` (${selectedNotification.relatedComplaintId.status})` : ''}
                  </div>
                )}
                {selectedNotification.relatedUserId && (
                  <div>
                    <strong style={{ color: '#1f2937' }}>Related User:</strong> {selectedNotification.relatedUserId?.name || 'User linked'}
                    {selectedNotification.relatedUserId?.email ? ` (${selectedNotification.relatedUserId.email})` : ''}
                  </div>
                )}
              </div>

              {selectedNotification.relatedComplaintId && (
                <div style={{ marginTop: '1rem', paddingTop: '0.9rem', borderTop: '1px solid #edf2f7' }}>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#1f2937', marginBottom: '0.55rem' }}>
                    Change Complaint Status
                  </div>
                  <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <select
                      value={selectedNotificationStatus}
                      onChange={(e) => setSelectedNotificationStatus(e.target.value)}
                      disabled={updatingNotificationStatus}
                      style={{
                        border: '1px solid #cfd8e3',
                        borderRadius: '8px',
                        padding: '0.5rem 0.65rem',
                        minWidth: '190px',
                        fontSize: '0.88rem',
                        color: '#1f2937',
                        background: '#fff'
                      }}
                    >
                      <option value="Open">Opened</option>
                      <option value="In Progress">In-progress</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Closed">Closed</option>
                    </select>
                    <button
                      onClick={handleNotificationStatusUpdate}
                      disabled={updatingNotificationStatus || !selectedNotificationStatus}
                      style={{
                        border: 'none',
                        background: updatingNotificationStatus ? '#93c5fd' : '#1d4ed8',
                        color: 'white',
                        borderRadius: '8px',
                        padding: '0.5rem 0.9rem',
                        fontSize: '0.82rem',
                        fontWeight: 700,
                        cursor: updatingNotificationStatus ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {updatingNotificationStatus ? 'Updating...' : 'Update Status'}
                    </button>
                  </div>
                  {notificationStatusFeedback && (
                    <div style={{
                      marginTop: '0.55rem',
                      fontSize: '0.8rem',
                      color: notificationStatusFeedback.toLowerCase().includes('success') ? '#166534' : '#b91c1c'
                    }}>
                      {notificationStatusFeedback}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem' }}>
        {error && (
          <div style={{
            background: '#fee',
            border: '1px solid #fcc',
            color: '#c33',
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '2rem'
          }}>
            {error}
          </div>
        )}

        {/* SYSTEM OVERVIEW CARDS */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1.5rem',
          marginBottom: '2.5rem'
        }}>
          {/* Total Users */}
          <div style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '1.8rem',
            borderRadius: '12px',
            boxShadow: '0 8px 25px rgba(102, 126, 234, 0.25)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute',
              top: '-20px',
              right: '-20px',
              fontSize: '5rem',
              opacity: 0.15
            }}>👥</div>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ fontSize: '0.85rem', opacity: 0.9, marginBottom: '0.5rem' }}>Total Users</div>
              <div style={{ fontSize: '2.8rem', fontWeight: '800', marginBottom: '0.3rem' }}>
                {summary.userStats.totalUsers}
              </div>
              <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>
                {summary.userStats.totalAdmins} Admins · {summary.userStats.totalStudents} Users
              </div>
            </div>
          </div>

          {/* New Users */}
          <div style={{
            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            color: 'white',
            padding: '1.8rem',
            borderRadius: '12px',
            boxShadow: '0 8px 25px rgba(245, 87, 108, 0.25)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute',
              top: '-20px',
              right: '-20px',
              fontSize: '5rem',
              opacity: 0.15
            }}>✨</div>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ fontSize: '0.85rem', opacity: 0.9, marginBottom: '0.5rem' }}>New This Month</div>
              <div style={{ fontSize: '2.8rem', fontWeight: '800', marginBottom: '0.3rem' }}>
                {summary.userStats.newUsersThisMonth}
              </div>
              <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>Recent registrations</div>
            </div>
          </div>

          {/* Active Sessions */}
          <div style={{
            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            color: 'white',
            padding: '1.8rem',
            borderRadius: '12px',
            boxShadow: '0 8px 25px rgba(79, 172, 254, 0.25)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute',
              top: '-20px',
              right: '-20px',
              fontSize: '5rem',
              opacity: 0.15
            }}>⚡</div>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ fontSize: '0.85rem', opacity: 0.9, marginBottom: '0.5rem' }}>Response Time</div>
              <div style={{ fontSize: '2.8rem', fontWeight: '800', marginBottom: '0.3rem' }}>
                {systemHealth.responseTime}
              </div>
              <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>System performance</div>
            </div>
          </div>

          {/* Storage Info */}
          <div style={{
            background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
            color: 'white',
            padding: '1.8rem',
            borderRadius: '12px',
            boxShadow: '0 8px 25px rgba(67, 233, 123, 0.25)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute',
              top: '-20px',
              right: '-20px',
              fontSize: '5rem',
              opacity: 0.15
            }}>💾</div>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ fontSize: '0.85rem', opacity: 0.9, marginBottom: '0.5rem' }}>Database Size</div>
              <div style={{ fontSize: '2.8rem', fontWeight: '800', marginBottom: '0.3rem' }}>
                {systemHealth.dbSize}
              </div>
              <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>Total: {systemHealth.storageUsed}</div>
            </div>
          </div>
        </div>

        {/* TAB NAVIGATION */}
        <div style={{
          background: isDarkMode ? '#2d2d2d' : 'white',
          borderRadius: '12px',
          boxShadow: isDarkMode ? '0 2px 15px rgba(0,0,0,0.3)' : '0 2px 15px rgba(0,0,0,0.08)',
          marginBottom: '2rem'
        }}>
          <div style={{
            display: 'flex',
            borderBottom: `2px solid ${isDarkMode ? '#444' : '#f0f0f0'}`,
            paddingLeft: '1rem'
          }}>
            {[
              { id: 'users', label: '👥 User Management', icon: '👥' },
              { id: 'complaints', label: '📝 Complaints Management', icon: '📝' },
              { id: 'customers', label: '🛍️ Customers', icon: '🛍️' },
              { id: 'analytics', label: '📊 Analytics', icon: '📊' },
              { id: 'activity', label: '📋 Activity Logs', icon: '📋' },
              { id: 'settings', label: '⚙️ System Settings', icon: '⚙️' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  background: activeTab === tab.id ? '#667eea' : 'transparent',
                  color: activeTab === tab.id ? 'white' : (isDarkMode ? '#aaa' : '#666'),
                  border: 'none',
                  padding: '1.2rem 2rem',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: activeTab === tab.id ? '600' : '500',
                  borderRadius: '12px 12px 0 0',
                  transition: 'all 0.3s',
                  borderBottom: activeTab === tab.id ? '3px solid #667eea' : 'none'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB CONTENT */}
          <div style={{ padding: '2rem', background: isDarkMode ? '#3a3a3a' : 'white', color: isDarkMode ? '#e0e0e0' : '#333' }}>
            {/* USER MANAGEMENT TAB */}
            {activeTab === 'users' && (
              <div>
                {/* Search & Filter Controls */}
                <div style={{
                  display: 'flex',
                  gap: '1rem',
                  marginBottom: '2rem',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <div style={{ display: 'flex', gap: '1rem', flex: '1', minWidth: '300px' }}>
                    <input
                      type="text"
                      placeholder="🔍 Search users by name or email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      style={{
                        flex: '1',
                        padding: '0.9rem 1.2rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        outline: 'none',
                        transition: 'all 0.3s'
                      }}
                      onFocus={(e) => e.target.style.borderColor = '#667eea'}
                      onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
                    />
                    <select
                      value={filterRole}
                      onChange={(e) => setFilterRole(e.target.value)}
                      style={{
                        padding: '0.9rem 1.2rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        cursor: 'pointer',
                        outline: 'none',
                        background: 'white'
                      }}
                    >
                      <option value="all">All Roles</option>
                      <option value="admin">Admin</option>
                      <option value="student">User</option>
                      <option value="superadmin">Super Admin</option>
                    </select>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      style={{
                        padding: '0.9rem 1.2rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        cursor: 'pointer',
                        outline: 'none',
                        background: 'white'
                      }}
                    >
                      <option value="recent">Most Recent</option>
                      <option value="name">Name A-Z</option>
                      <option value="role">By Role</option>
                    </select>
                  </div>
                  <button
                    onClick={handleExportUsers}
                    style={{
                      background: '#43e97b',
                      color: 'white',
                      border: 'none',
                      padding: '0.9rem 1.8rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      fontWeight: '600',
                      boxShadow: '0 4px 12px rgba(67, 233, 123, 0.3)',
                      transition: 'all 0.3s'
                    }}
                    onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
                    onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
                  >
                    📥 Export CSV
                  </button>
                </div>

                {/* Results Count */}
                <div style={{ marginBottom: '1.5rem', fontSize: '0.95rem', color: '#666' }}>
                  Showing <strong>{paginatedUsers.length}</strong> of <strong>{sortedUsers.length}</strong> users
                  {searchTerm && ` (filtered from ${users.length} total)`}
                </div>

                {/* User Table */}
                <div style={{
                  overflowX: 'auto',
                  borderRadius: '8px',
                  border: '1px solid #e0e0e0'
                }}>
                  <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    background: 'white'
                  }}>
                    <thead>
                      <tr style={{ background: '#f8f9fa' }}>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#333' }}>User</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#333' }}>Email</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#333' }}>Role</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#333' }}>Joined</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#333' }}>Last Login</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#333' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedUsers.length > 0 ? paginatedUsers.map((user) => (
                        <tr
                          key={user._id}
                          style={{
                            borderBottom: '1px solid #f0f0f0',
                            transition: 'all 0.2s'
                          }}
                          onMouseOver={(e) => e.currentTarget.style.background = '#f9f9f9'}
                          onMouseOut={(e) => e.currentTarget.style.background = 'white'}
                        >
                          <td style={{ padding: '1rem' }}>
                            <div style={{ fontWeight: '600', color: '#333' }}>{user.name}</div>
                          </td>
                          <td style={{ padding: '1rem', color: '#666' }}>{user.email}</td>
                          <td style={{ padding: '1rem' }}>
                            <select
                              value={user.role}
                              onChange={(e) => handleRoleChange(user._id, e.target.value)}
                              disabled={roleUpdatingId === user._id}
                              style={{
                                padding: '0.5rem 0.8rem',
                                borderRadius: '5px',
                                border: '1px solid #ddd',
                                background: user.role === 'admin' ? '#ffe6e6' : 
                                           user.role === 'superadmin' ? '#ffe6f0' : '#e6f7ff',
                                color: user.role === 'admin' ? '#721c24' : 
                                       user.role === 'superadmin' ? '#c2185b' : '#0c5460',
                                fontWeight: '600',
                                cursor: 'pointer',
                                fontSize: '0.85rem'
                              }}
                            >
                              <option value="student">User</option>
                              <option value="admin">Admin</option>
                              <option value="superadmin">Super Admin</option>
                            </select>
                            {roleUpdatingId === user._id && (
                              <span style={{ marginLeft: '0.5rem', fontSize: '0.8rem', color: '#999' }}>Updating...</span>
                            )}
                          </td>
                          <td style={{ padding: '1rem', color: '#666', fontSize: '0.9rem' }}>
                            {formatDate(user.createdAt)}
                          </td>
                          <td style={{ padding: '1rem', color: '#666', fontSize: '0.9rem' }}>
                            {user.lastLogin ? formatDateTime(user.lastLogin) : 'Never'}
                          </td>
                          <td style={{ padding: '1rem', textAlign: 'center' }}>
                            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                              <button
                                onClick={() => handleViewUserDetails(user)}
                                style={{
                                  background: '#667eea',
                                  color: 'white',
                                  border: 'none',
                                  padding: '0.5rem 1rem',
                                  borderRadius: '5px',
                                  cursor: 'pointer',
                                  fontSize: '0.85rem',
                                  fontWeight: '500'
                                }}
                              >
                                👁️ View
                              </button>
                              <button
                                onClick={() => handleDeleteUser(user)}
                                style={{
                                  background: '#f5576c',
                                  color: 'white',
                                  border: 'none',
                                  padding: '0.5rem 1rem',
                                  borderRadius: '5px',
                                  cursor: 'pointer',
                                  fontSize: '0.85rem',
                                  fontWeight: '500'
                                }}
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan="6" style={{ padding: '3rem', textAlign: 'center', color: '#999' }}>
                            No users found{searchTerm && ' matching your search'}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    marginTop: '2rem'
                  }}>
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      style={{
                        padding: '0.7rem 1.2rem',
                        border: '1px solid #ddd',
                        background: currentPage === 1 ? '#f5f5f5' : 'white',
                        color: currentPage === 1 ? '#999' : '#333',
                        borderRadius: '6px',
                        cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                        fontWeight: '500'
                      }}
                    >
                      ← Previous
                    </button>
                    <div style={{ display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                      {[...Array(totalPages)].map((_, i) => (
                        <button
                          key={i + 1}
                          onClick={() => setCurrentPage(i + 1)}
                          style={{
                            padding: '0.7rem 1rem',
                            border: '1px solid #ddd',
                            background: currentPage === i + 1 ? '#667eea' : 'white',
                            color: currentPage === i + 1 ? 'white' : '#333',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: currentPage === i + 1 ? '600' : '500',
                            minWidth: '40px'
                          }}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      style={{
                        padding: '0.7rem 1.2rem',
                        border: '1px solid #ddd',
                        background: currentPage === totalPages ? '#f5f5f5' : 'white',
                        color: currentPage === totalPages ? '#999' : '#333',
                        borderRadius: '6px',
                        cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                        fontWeight: '500'
                      }}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* COMPLAINTS MANAGEMENT TAB */}
            {activeTab === 'complaints' && (
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>
                  📝 All User Complaints
                </h3>

                {/* Search & Filter Controls */}
                <div style={{
                  display: 'flex',
                  gap: '1rem',
                  marginBottom: '2rem',
                  flexWrap: 'wrap'
                }}>
                  <input
                    type="text"
                    placeholder="🔍 Search by title, customer name, or email..."
                    value={complaintSearchTerm}
                    onChange={(e) => setComplaintSearchTerm(e.target.value)}
                    style={{
                      flex: '2',
                      minWidth: '300px',
                      padding: '0.8rem 1rem',
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      fontSize: '0.95rem'
                    }}
                  />
                  <select
                    value={complaintFilterStatus}
                    onChange={(e) => setComplaintFilterStatus(e.target.value)}
                    style={{
                      padding: '0.8rem 1rem',
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      fontSize: '0.95rem',
                      minWidth: '150px'
                    }}
                  >
                    <option value="all">All Statuses</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                  <select
                    value={complaintFilterPriority}
                    onChange={(e) => setComplaintFilterPriority(e.target.value)}
                    style={{
                      padding: '0.8rem 1rem',
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      fontSize: '0.95rem',
                      minWidth: '150px'
                    }}
                  >
                    <option value="all">All Priorities</option>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>

                {/* Complaints Table */}
                <div style={{
                  overflowX: 'auto',
                  background: '#f9f9f9',
                  borderRadius: '8px',
                  border: '1px solid #e0e0e0'
                }}>
                  <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '0.9rem'
                  }}>
                    <thead>
                      <tr style={{
                        background: '#667eea',
                        color: 'white'
                      }}>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Title</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Customer</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Contact</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Platform</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>Priority</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>Status</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>Created</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(() => {
                        // Filter complaints
                        let filteredComplaints = complaints.filter(complaint => {
                          const matchesSearch = !complaintSearchTerm || 
                            complaint.title?.toLowerCase().includes(complaintSearchTerm.toLowerCase()) ||
                            complaint.customerName?.toLowerCase().includes(complaintSearchTerm.toLowerCase()) ||
                            complaint.customerEmail?.toLowerCase().includes(complaintSearchTerm.toLowerCase());
                          
                          const matchesStatus = complaintFilterStatus === 'all' || complaint.status === complaintFilterStatus;
                          const matchesPriority = complaintFilterPriority === 'all' || complaint.priority === complaintFilterPriority;
                          
                          return matchesSearch && matchesStatus && matchesPriority;
                        });

                        if (filteredComplaints.length === 0) {
                          return (
                            <tr>
                              <td colSpan="8" style={{
                                padding: '3rem',
                                textAlign: 'center',
                                color: '#999',
                                fontSize: '1rem'
                              }}>
                                No complaints found
                              </td>
                            </tr>
                          );
                        }

                        return filteredComplaints.map((complaint, index) => (
                          <tr key={complaint._id} style={{
                            background: index % 2 === 0 ? 'white' : '#f9f9f9',
                            borderBottom: '1px solid #e0e0e0'
                          }}>
                            <td style={{
                              padding: '1rem',
                              fontWeight: '500',
                              maxWidth: '200px',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}>
                              {complaint.title}
                            </td>
                            <td style={{ padding: '1rem' }}>
                              <div style={{ fontWeight: '500' }}>{complaint.customerName}</div>
                            </td>
                            <td style={{ padding: '1rem', fontSize: '0.85rem', color: '#666' }}>
                              <div>{complaint.customerEmail}</div>
                              {complaint.customerPhone && (
                                <div style={{ marginTop: '0.2rem' }}>{complaint.customerPhone}</div>
                              )}
                            </td>
                            <td style={{ padding: '1rem' }}>{complaint.platform}</td>
                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                              <span style={{
                                display: 'inline-block',
                                padding: '0.4rem 0.8rem',
                                borderRadius: '20px',
                                fontSize: '0.8rem',
                                fontWeight: '600',
                                background: complaint.priority === 'Critical' ? '#fee' :
                                           complaint.priority === 'High' ? '#ffe4e6' :
                                           complaint.priority === 'Medium' ? '#fff4e6' : '#e8f5e9',
                                color: complaint.priority === 'Critical' ? '#c00' :
                                       complaint.priority === 'High' ? '#e91e63' :
                                       complaint.priority === 'Medium' ? '#ff9800' : '#4caf50'
                              }}>
                                {complaint.priority}
                              </span>
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                              <select
                                value={complaint.status}
                                onChange={(e) => handleStatusChange(complaint._id, e.target.value)}
                                disabled={updatingComplaintId === complaint._id}
                                style={{
                                  padding: '0.4rem 0.8rem',
                                  borderRadius: '20px',
                                  fontSize: '0.8rem',
                                  fontWeight: '600',
                                  border: '2px solid',
                                  cursor: updatingComplaintId === complaint._id ? 'wait' : 'pointer',
                                  outline: 'none',
                                  background: complaint.status === 'Closed' ? '#e0e0e0' :
                                             complaint.status === 'Resolved' ? '#e8f5e9' :
                                             complaint.status === 'In Progress' ? '#e3f2fd' : '#fff9c4',
                                  color: complaint.status === 'Closed' ? '#666' :
                                         complaint.status === 'Resolved' ? '#4caf50' :
                                         complaint.status === 'In Progress' ? '#2196f3' : '#f57c00',
                                  borderColor: complaint.status === 'Closed' ? '#999' :
                                              complaint.status === 'Resolved' ? '#4caf50' :
                                              complaint.status === 'In Progress' ? '#2196f3' : '#f57c00',
                                  opacity: updatingComplaintId === complaint._id ? 0.6 : 1,
                                  transition: 'all 0.2s ease'
                                }}
                              >
                                <option value="Open">Open</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Resolved">Resolved</option>
                                <option value="Closed">Closed</option>
                              </select>
                              {updatingComplaintId === complaint._id && (
                                <div style={{ fontSize: '0.7rem', color: '#666', marginTop: '0.2rem' }}>
                                  Updating...
                                </div>
                              )}
                            </td>
                            <td style={{
                              padding: '1rem',
                              textAlign: 'center',
                              fontSize: '0.85rem',
                              color: '#666'
                            }}>
                              {new Date(complaint.createdAt).toLocaleDateString()}
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                              <button
                                onClick={() => {
                                  setSelectedComplaint(complaint);
                                  setShowComplaintDetailsModal(true);
                                }}
                                style={{
                                  padding: '0.5rem 0.8rem',
                                  background: '#667eea',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontSize: '0.85rem',
                                  fontWeight: '500',
                                  marginRight: '0.5rem'
                                }}
                              >
                                View
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedComplaint(complaint);
                                  setShowAssignModal(true);
                                }}
                                style={{
                                  padding: '0.5rem 0.8rem',
                                  background: '#28a745',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '6px',
                                  cursor: 'pointer',
                                  fontSize: '0.85rem',
                                  fontWeight: '500'
                                }}
                              >
                                Assign
                              </button>
                            </td>
                          </tr>
                        ));
                      })()}
                    </tbody>
                  </table>
                </div>

                {/* Summary Stats */}
                <div style={{
                  marginTop: '2rem',
                  display: 'flex',
                  gap: '1rem',
                  flexWrap: 'wrap'
                }}>
                  <div style={{
                    padding: '1rem',
                    background: 'white',
                    borderRadius: '8px',
                    border: '1px solid #e0e0e0',
                    flex: '1',
                    minWidth: '150px'
                  }}>
                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.3rem' }}>Total Complaints</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#667eea' }}>{complaints.length}</div>
                  </div>
                  <div style={{
                    padding: '1rem',
                    background: 'white',
                    borderRadius: '8px',
                    border: '1px solid #e0e0e0',
                    flex: '1',
                    minWidth: '150px'
                  }}>
                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.3rem' }}>Open</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#f57c00' }}>
                      {complaints.filter(c => c.status === 'Open').length}
                    </div>
                  </div>
                  <div style={{
                    padding: '1rem',
                    background: 'white',
                    borderRadius: '8px',
                    border: '1px solid #e0e0e0',
                    flex: '1',
                    minWidth: '150px'
                  }}>
                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.3rem' }}>In Progress</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#2196f3' }}>
                      {complaints.filter(c => c.status === 'In Progress').length}
                    </div>
                  </div>
                  <div style={{
                    padding: '1rem',
                    background: 'white',
                    borderRadius: '8px',
                    border: '1px solid #e0e0e0',
                    flex: '1',
                    minWidth: '150px'
                  }}>
                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.3rem' }}>Resolved</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#4caf50' }}>
                      {complaints.filter(c => c.status === 'Resolved').length}
                    </div>
                  </div>
                  <div style={{
                    padding: '1rem',
                    background: 'white',
                    borderRadius: '8px',
                    border: '1px solid #e0e0e0',
                    flex: '1',
                    minWidth: '150px'
                  }}>
                    <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.3rem' }}>Critical Priority</div>
                    <div style={{ fontSize: '1.8rem', fontWeight: '700', color: '#c00' }}>
                      {complaints.filter(c => c.priority === 'Critical').length}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CUSTOMERS TAB */}
            {activeTab === 'customers' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: '600', margin: 0, color: isDarkMode ? '#fff' : '#333' }}>
                    🛍️ Customer Management
                  </h3>
                  <button
                    onClick={() => {
                      const customersToExport = (() => {
                        const uniqueCustomers = new Map();
                        complaints.forEach(complaint => {
                          if (complaint.customerId && !uniqueCustomers.has(complaint.customerId._id)) {
                            uniqueCustomers.set(complaint.customerId._id, complaint.customerId);
                          }
                        });
                        return Array.from(uniqueCustomers.values());
                      })();
                      exportCustomersToCSV(customersToExport, 'customers-report');
                    }}
                    style={{
                      background: '#10b981',
                      color: 'white',
                      border: 'none',
                      padding: '0.8rem 1.5rem',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600',
                      transition: 'all 0.3s'
                    }}
                    onMouseOver={(e) => e.target.style.background = '#059669'}
                    onMouseOut={(e) => e.target.style.background = '#10b981'}
                  >
                    📥 Export Customers CSV
                  </button>
                </div>
                <div style={{
                  overflowX: 'auto',
                  background: isDarkMode ? '#2d2d2d' : '#f9f9f9',
                  borderRadius: '8px',
                  border: `1px solid ${isDarkMode ? '#444' : '#e0e0e0'}`
                }}>
                  <table style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '0.9rem'
                  }}>
                    <thead>
                      <tr style={{ background: '#667eea', color: 'white' }}>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Name</th>
                        <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600' }}>Email</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>Complaints</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>Registered</th>
                        <th style={{ padding: '1rem', textAlign: 'center', fontWeight: '600' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(() => {
                        if (!complaints || complaints.length === 0) {
                          return (
                            <tr>
                              <td colSpan="5" style={{
                                padding: '3rem',
                                textAlign: 'center',
                                color: '#999'
                              }}>
                                No customers found
                              </td>
                            </tr>
                          );
                        }

                        // Get unique customers from complaints
                        const customerMap = new Map();
                        complaints.forEach(complaint => {
                          const key = complaint.customerEmail;
                          if (!customerMap.has(key)) {
                            customerMap.set(key, {
                              name: complaint.customerName,
                              email: complaint.customerEmail,
                              phone: complaint.customerPhone,
                              complaintCount: 0,
                              createdAt: complaint.createdAt
                            });
                          }
                          customerMap.get(key).complaintCount++;
                        });

                        return Array.from(customerMap.values()).map((customer, idx) => (
                          <tr key={customer.email} style={{
                            background: idx % 2 === 0 ? 'white' : '#f9f9f9',
                            borderBottom: '1px solid #e0e0e0'
                          }}>
                            <td style={{ padding: '1rem', fontWeight: '500' }}>
                              {customer.name}
                            </td>
                            <td style={{ padding: '1rem', fontSize: '0.9rem', color: '#666' }}>
                              {customer.email}
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center', fontWeight: '600', color: '#667eea' }}>
                              {customer.complaintCount}
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center', fontSize: '0.85rem', color: '#666' }}>
                              {new Date(customer.createdAt).toLocaleDateString()}
                            </td>
                            <td style={{ padding: '1rem', textAlign: 'center' }}>
                              <button style={{
                                padding: '0.5rem 1rem',
                                background: '#667eea',
                                color: 'white',
                                border: 'none',
                                borderRadius: '6px',
                                fontSize: '0.85rem',
                                cursor: 'pointer',
                                marginRight: '0.5rem'
                              }}>
                                View
                              </button>
                            </td>
                          </tr>
                        ));
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ANALYTICS TAB */}
            {activeTab === 'analytics' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: '600', margin: 0, color: isDarkMode ? '#fff' : '#333' }}>
                    📊 System Analytics & Reports
                  </h3>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                      onClick={() => exportComplaintsToCSV(complaints, 'complaints-report')}
                      style={{
                        background: '#667eea',
                        color: 'white',
                        border: 'none',
                        padding: '0.8rem 1.5rem',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600',
                        transition: 'all 0.3s'
                      }}
                      onMouseOver={(e) => e.target.style.background = '#5568d3'}
                      onMouseOut={(e) => e.target.style.background = '#667eea'}
                    >
                      📥 Export Complaints CSV
                    </button>
                  </div>
                </div>

                {/* Interactive Charts */}
                <AnalyticsCharts complaints={complaints} />
              </div>
            )}

            {/* ACTIVITY LOGS TAB */}
            {activeTab === 'activity' && (
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>
                  📊 Recent System Activity
                </h3>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '2rem'
                }}>
                  {/* Recent Logins */}
                  <div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem', color: '#333' }}>
                      🔐 Recent User Logins
                    </h4>
                    <div style={{
                      background: '#f9f9f9',
                      padding: '1rem',
                      borderRadius: '8px',
                      border: '1px solid #e0e0e0'
                    }}>
                      {summary.recentLogins && summary.recentLogins.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                          {summary.recentLogins.slice(0, 10).map((login, idx) => (
                            <div
                              key={idx}
                              style={{
                                background: 'white',
                                padding: '1rem',
                                borderRadius: '6px',
                                borderLeft: '4px solid #667eea',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <div>
                                <div style={{ fontWeight: '600', color: '#333' }}>{login.name}</div>
                                <div style={{ fontSize: '0.85rem', color: '#666' }}>{login.email}</div>
                              </div>
                              <div style={{ fontSize: '0.85rem', color: '#999', textAlign: 'right' }}>
                                {login.lastLogin && formatDateTime(login.lastLogin)}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
                          No recent login activity
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Recent Registrations */}
                  <div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem', color: '#333' }}>
                      ✨ New User Registrations
                    </h4>
                    <div style={{
                      background: '#f9f9f9',
                      padding: '1rem',
                      borderRadius: '8px',
                      border: '1px solid #e0e0e0'
                    }}>
                      {summary.recentRegistrations && summary.recentRegistrations.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                          {summary.recentRegistrations.slice(0, 10).map((reg, idx) => (
                            <div
                              key={idx}
                              style={{
                                background: 'white',
                                padding: '1rem',
                                borderRadius: '6px',
                                borderLeft: '4px solid #43e97b',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <div>
                                <div style={{ fontWeight: '600', color: '#333' }}>{reg.name}</div>
                                <div style={{ fontSize: '0.85rem', color: '#666' }}>
                                  <span style={{
                                    background: reg.role === 'admin' ? '#ffe6e6' : '#e6f7ff',
                                    color: reg.role === 'admin' ? '#721c24' : '#0c5460',
                                    padding: '0.2rem 0.6rem',
                                    borderRadius: '4px',
                                    fontSize: '0.75rem',
                                    fontWeight: '600'
                                  }}>
                                    {reg.role.toUpperCase()}
                                  </span>
                                </div>
                              </div>
                              <div style={{ fontSize: '0.85rem', color: '#999', textAlign: 'right' }}>
                                {formatDate(reg.createdAt)}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ textAlign: 'center', padding: '2rem', color: '#999' }}>
                          No recent registrations
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* System Statistics */}
                <div style={{ marginTop: '2rem' }}>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem', color: '#333' }}>
                    📈 System-Wide Statistics
                  </h4>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '1rem'
                  }}>
                    <div style={{
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      color: 'white',
                      padding: '1.5rem',
                      borderRadius: '8px',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>Total Customers</div>
                      <div style={{ fontSize: '2.5rem', fontWeight: '800', margin: '0.5rem 0' }}>
                        {summary.customerStats.total}
                      </div>
                      <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>
                        {summary.customerStats.active} active
                      </div>
                    </div>
                    <div style={{
                      background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                      color: 'white',
                      padding: '1.5rem',
                      borderRadius: '8px',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>Total Complaints</div>
                      <div style={{ fontSize: '2.5rem', fontWeight: '800', margin: '0.5rem 0' }}>
                        {summary.complaintStats.total}
                      </div>
                      <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>
                        {summary.complaintStats.open} open
                      </div>
                    </div>
                    <div style={{
                      background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                      color: 'white',
                      padding: '1.5rem',
                      borderRadius: '8px',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>Resolution Rate</div>
                      <div style={{ fontSize: '2.5rem', fontWeight: '800', margin: '0.5rem 0' }}>
                        {Math.round((summary.complaintStats.resolved / (summary.complaintStats.total || 1)) * 100)}%
                      </div>
                      <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>
                        {summary.complaintStats.resolved} resolved
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SYSTEM SETTINGS TAB */}
            {activeTab === 'settings' && (
              <div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1.5rem' }}>
                  ⚙️ System Configuration
                </h3>
                <div style={{
                  display: 'grid',
                  gap: '1.5rem'
                }}>
                  {/* System Health */}
                  <div style={{
                    background: '#f9f9f9',
                    padding: '1.5rem',
                    borderRadius: '8px',
                    border: '1px solid #e0e0e0'
                  }}>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem', color: '#333' }}>
                      💚 System Health Monitor
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.8rem', background: 'white', borderRadius: '6px' }}>
                        <span style={{ fontWeight: '500', color: '#666' }}>Uptime</span>
                        <span style={{ fontWeight: '700', color: '#43e97b' }}>{systemHealth.uptime}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.8rem', background: 'white', borderRadius: '6px' }}>
                        <span style={{ fontWeight: '500', color: '#666' }}>Response Time</span>
                        <span style={{ fontWeight: '700', color: '#4facfe' }}>{systemHealth.responseTime}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.8rem', background: 'white', borderRadius: '6px' }}>
                        <span style={{ fontWeight: '500', color: '#666' }}>Storage Used</span>
                        <span style={{ fontWeight: '700', color: '#667eea' }}>{systemHealth.storageUsed}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.8rem', background: 'white', borderRadius: '6px' }}>
                        <span style={{ fontWeight: '500', color: '#666' }}>Database Size</span>
                        <span style={{ fontWeight: '700', color: '#f093fb' }}>{systemHealth.dbSize}</span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div style={{
                    background: '#f9f9f9',
                    padding: '1.5rem',
                    borderRadius: '8px',
                    border: '1px solid #e0e0e0'
                  }}>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem', color: '#333' }}>
                      ⚡ Quick Administrative Actions
                    </h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                      <button
                        style={{
                          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                          color: 'white',
                          border: 'none',
                          padding: '1.2rem',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '1rem',
                          fontWeight: '600',
                          boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
                        }}
                      >
                        🔄 Clear Cache
                      </button>
                      <button
                        style={{
                          background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                          color: 'white',
                          border: 'none',
                          padding: '1.2rem',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '1rem',
                          fontWeight: '600',
                          boxShadow: '0 4px 12px rgba(67, 233, 123, 0.3)'
                        }}
                      >
                        💾 Backup Database
                      </button>
                      <button
                        style={{
                          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                          color: 'white',
                          border: 'none',
                          padding: '1.2rem',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '1rem',
                          fontWeight: '600',
                          boxShadow: '0 4px 12px rgba(245, 87, 108, 0.3)'
                        }}
                      >
                        📧 Send Notifications
                      </button>
                      <button
                        onClick={handleExportUsers}
                        style={{
                          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                          color: 'white',
                          border: 'none',
                          padding: '1.2rem',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '1rem',
                          fontWeight: '600',
                          boxShadow: '0 4px 12px rgba(79, 172, 254, 0.3)'
                        }}
                      >
                        📥 Export All Data
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteModal && (
        <ConfirmModal
          title="Delete User"
          message={`Are you sure you want to delete "${selectedUser?.name}"? This action cannot be undone.`}
          onConfirm={confirmDelete}
          onCancel={() => {
            setShowDeleteModal(false);
            setSelectedUser(null);
          }}
          loading={deleting}
        />
      )}

      {/* USER DETAILS MODAL */}
      {showUserDetailsModal && selectedUser && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
          }}
          onClick={() => setShowUserDetailsModal(false)}
        >
          <div
            style={{
              background: isDarkMode ? '#2d2d2d' : 'white',
              padding: '2rem',
              borderRadius: '12px',
              maxWidth: '500px',
              width: '90%',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
              color: isDarkMode ? '#e0e0e0' : '#333'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1.5rem', color: isDarkMode ? '#fff' : '#333' }}>
              👤 User Details
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.85rem', color: isDarkMode ? '#aaa' : '#999', marginBottom: '0.3rem' }}>Name</div>
                <div style={{ fontSize: '1.1rem', fontWeight: '600', color: isDarkMode ? '#fff' : '#333' }}>{selectedUser.name}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', color: isDarkMode ? '#aaa' : '#999', marginBottom: '0.3rem' }}>Email</div>
                <div style={{ fontSize: '1.1rem', fontWeight: '600', color: isDarkMode ? '#fff' : '#333' }}>{selectedUser.email}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', color: isDarkMode ? '#aaa' : '#999', marginBottom: '0.3rem' }}>Role</div>
                <div>
                  <span style={{
                    background: selectedUser.role === 'admin' ? '#ffe6e6' : '#e6f7ff',
                    color: selectedUser.role === 'admin' ? '#721c24' : '#0c5460',
                    padding: '0.4rem 0.8rem',
                    borderRadius: '5px',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    textTransform: 'uppercase'
                  }}>
                    {selectedUser.role}
                  </span>
                </div>
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', color: '#999', marginBottom: '0.3rem' }}>Joined</div>
                <div style={{ fontSize: '1rem', color: '#333' }}>{formatDateTime(selectedUser.createdAt)}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.85rem', color: '#999', marginBottom: '0.3rem' }}>Last Login</div>
                <div style={{ fontSize: '1rem', color: '#333' }}>
                  {selectedUser.lastLogin ? formatDateTime(selectedUser.lastLogin) : 'Never logged in'}
                </div>
              </div>
            </div>
            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowUserDetailsModal(false)}
                style={{
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  padding: '0.8rem 2rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600'
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COMPLAINT DETAILS MODAL */}
      {showComplaintDetailsModal && selectedComplaint && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000,
            overflowY: 'auto',
            padding: '2rem 0'
          }}
          onClick={() => setShowComplaintDetailsModal(false)}
        >
          <div
            style={{
              background: isDarkMode ? '#2d2d2d' : 'white',
              padding: '2.5rem',
              borderRadius: '12px',
              maxWidth: '700px',
              width: '90%',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)',
              maxHeight: '90vh',
              overflowY: 'auto',
              color: isDarkMode ? '#e0e0e0' : '#333'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ 
              fontSize: '1.8rem', 
              fontWeight: '700', 
              marginBottom: '1.5rem', 
              color: isDarkMode ? '#fff' : '#333',
              borderBottom: '3px solid #667eea',
              paddingBottom: '0.8rem'
            }}>
              📝 Complaint Details
            </h3>

            {/* Complaint Information */}
            <div style={{ marginBottom: '2rem' }}>
              <h4 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '1rem', color: '#667eea' }}>
                Complaint Information
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', color: isDarkMode ? '#aaa' : '#999', marginBottom: '0.3rem', fontWeight: '500' }}>Title</div>
                  <div style={{ fontSize: '1.15rem', fontWeight: '600', color: isDarkMode ? '#fff' : '#333' }}>{selectedComplaint.title}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', color: isDarkMode ? '#aaa' : '#999', marginBottom: '0.3rem', fontWeight: '500' }}>Description</div>
                  <div style={{ 
                    fontSize: '1rem', 
                    color: isDarkMode ? '#ddd' : '#333', 
                    lineHeight: '1.6',
                    background: isDarkMode ? '#3a3a3a' : '#f9f9f9',
                    padding: '1rem',
                    borderRadius: '6px',
                    border: `1px solid ${isDarkMode ? '#444' : '#e0e0e0'}`
                  }}>
                    {selectedComplaint.description}
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', color: isDarkMode ? '#aaa' : '#999', marginBottom: '0.3rem', fontWeight: '500' }}>Platform</div>
                    <div style={{ fontSize: '1rem', fontWeight: '600', color: isDarkMode ? '#fff' : '#333' }}>{selectedComplaint.platform}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.85rem', color: isDarkMode ? '#aaa' : '#999', marginBottom: '0.3rem', fontWeight: '500' }}>Category</div>
                    <div style={{ fontSize: '1rem', fontWeight: '600', color: isDarkMode ? '#fff' : '#333' }}>{selectedComplaint.category}</div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '0.85rem', color: isDarkMode ? '#aaa' : '#999', marginBottom: '0.3rem', fontWeight: '500' }}>Priority</div>
                    <span style={{
                      display: 'inline-block',
                      padding: '0.5rem 1rem',
                      borderRadius: '20px',
                      fontSize: '0.9rem',
                      fontWeight: '600',
                      background: selectedComplaint.priority === 'Critical' ? '#fee' :
                                 selectedComplaint.priority === 'High' ? '#ffe4e6' :
                                 selectedComplaint.priority === 'Medium' ? '#fff4e6' : '#e8f5e9',
                      color: selectedComplaint.priority === 'Critical' ? '#c00' :
                             selectedComplaint.priority === 'High' ? '#e91e63' :
                             selectedComplaint.priority === 'Medium' ? '#ff9800' : '#4caf50'
                    }}>
                      {selectedComplaint.priority}
                    </span>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.85rem', color: isDarkMode ? '#aaa' : '#999', marginBottom: '0.3rem', fontWeight: '500' }}>Status</div>
                    <span style={{
                      display: 'inline-block',
                      padding: '0.5rem 1rem',
                      borderRadius: '20px',
                      fontSize: '0.9rem',
                      fontWeight: '600',
                      background: selectedComplaint.status === 'Closed' ? '#e0e0e0' :
                                 selectedComplaint.status === 'Resolved' ? '#e8f5e9' :
                                 selectedComplaint.status === 'In Progress' ? '#e3f2fd' : '#fff9c4',
                      color: selectedComplaint.status === 'Closed' ? '#666' :
                             selectedComplaint.status === 'Resolved' ? '#4caf50' :
                             selectedComplaint.status === 'In Progress' ? '#2196f3' : '#f57c00'
                    }}>
                      {selectedComplaint.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer Information */}
            <div style={{ marginBottom: '2rem' }}>
              <h4 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '1rem', color: '#667eea' }}>
                👤 Customer Information
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', color: '#999', marginBottom: '0.3rem', fontWeight: '500' }}>Name</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: '600', color: '#333' }}>{selectedComplaint.customerName}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', color: '#999', marginBottom: '0.3rem', fontWeight: '500' }}>Email</div>
                  <div style={{ fontSize: '1rem', color: '#333' }}>{selectedComplaint.customerEmail}</div>
                </div>
                {selectedComplaint.customerPhone && (
                  <div>
                    <div style={{ fontSize: '0.85rem', color: '#999', marginBottom: '0.3rem', fontWeight: '500' }}>Phone</div>
                    <div style={{ fontSize: '1rem', color: '#333' }}>{selectedComplaint.customerPhone}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Resolution Information */}
            {selectedComplaint.resolution && (
              <div style={{ marginBottom: '2rem' }}>
                <h4 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '1rem', color: '#667eea' }}>
                  ✅ Resolution
                </h4>
                <div style={{ 
                  fontSize: '1rem', 
                  color: '#333', 
                  lineHeight: '1.6',
                  background: '#e8f5e9',
                  padding: '1rem',
                  borderRadius: '6px',
                  border: '1px solid #4caf50'
                }}>
                  {selectedComplaint.resolution}
                </div>
                {selectedComplaint.resolvedAt && (
                  <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.5rem' }}>
                    Resolved on: {new Date(selectedComplaint.resolvedAt).toLocaleString()}
                  </div>
                )}
              </div>
            )}

            {/* Dates */}
            <div style={{ marginBottom: '2rem' }}>
              <h4 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '1rem', color: '#667eea' }}>
                📅 Timeline
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', color: '#999', marginBottom: '0.3rem', fontWeight: '500' }}>Created</div>
                  <div style={{ fontSize: '0.95rem', color: '#333' }}>
                    {new Date(selectedComplaint.createdAt).toLocaleString()}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', color: '#999', marginBottom: '0.3rem', fontWeight: '500' }}>Last Updated</div>
                  <div style={{ fontSize: '0.95rem', color: '#333' }}>
                    {new Date(selectedComplaint.updatedAt).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Notes */}
            <div style={{ marginBottom: '2rem' }}>
              <h4 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '1rem', color: '#667eea' }}>
                📝 Admin Notes (Internal Only)
              </h4>
              <textarea
                value={adminNotes !== '' ? adminNotes : (selectedComplaint.adminNotes || '')}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add internal notes about this complaint (not visible to customer)..."
                style={{
                  width: '100%',
                  minHeight: '120px',
                  padding: '1rem',
                  border: '2px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  fontFamily: 'inherit',
                  resize: 'vertical',
                  boxSizing: 'border-box'
                }}
              />
              <button
                onClick={handleSaveAdminNotes}
                disabled={savingNotes}
                style={{
                  marginTop: '0.8rem',
                  background: savingNotes ? '#ccc' : '#4caf50',
                  color: 'white',
                  border: 'none',
                  padding: '0.7rem 1.5rem',
                  borderRadius: '6px',
                  cursor: savingNotes ? 'default' : 'pointer',
                  fontSize: '0.95rem',
                  fontWeight: '600'
                }}
              >
                {savingNotes ? 'Saving...' : '💾 Save Notes'}
              </button>
            </div>

            {/* Close Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', paddingTop: '1rem', borderTop: '2px solid #f0f0f0' }}>
              <button
                onClick={() => {
                  setShowComplaintDetailsModal(false);
                  setAdminNotes('');
                }}
                style={{
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  padding: '0.9rem 2.5rem',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600',
                  transition: 'all 0.3s'
                }}
                onMouseOver={(e) => e.target.style.background = '#5568d3'}
                onMouseOut={(e) => e.target.style.background = '#667eea'}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ASSIGNMENT MODAL */}
      {showAssignModal && selectedComplaint && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.6)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000
          }}
          onClick={() => setShowAssignModal(false)}
        >
          <div
            style={{
              background: 'white',
              padding: '2.5rem',
              borderRadius: '12px',
              maxWidth: '500px',
              width: '90%',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ 
              fontSize: '1.5rem', 
              fontWeight: '700', 
              marginBottom: '1.5rem', 
              color: '#333'
            }}>
              🎯 Assign Complaint
            </h3>

            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.5rem', fontWeight: '500' }}>
                Complaint: {selectedComplaint.title}
              </div>
              <div style={{ fontSize: '0.9rem', color: '#666' }}>
                Customer: {selectedComplaint.customerName}
              </div>
            </div>

            <div style={{ marginBottom: '2rem' }}>
              <label style={{ 
                display: 'block', 
                fontSize: '0.95rem', 
                fontWeight: '600',
                marginBottom: '0.8rem',
                color: '#333'
              }}>
                Assign To Admin/Staff:
              </label>
              <select
                value={assignToUserId}
                onChange={(e) => setAssignToUserId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.8rem',
                  border: '2px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  backgroundColor: 'white',
                  cursor: 'pointer',
                  fontFamily: 'inherit'
                }}
              >
                <option value="">-- Select Admin/Staff Member --</option>
                {users
                  .filter(u => u.role === 'admin' || u.role === 'superadmin')
                  .map(user => (
                    <option key={user._id} value={user._id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
              </select>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button
                onClick={() => {
                  setShowAssignModal(false);
                  setAssignToUserId('');
                }}
                style={{
                  background: '#f0f0f0',
                  color: '#333',
                  border: 'none',
                  padding: '0.8rem 2rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600'
                }}
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!assignToUserId) {
                    alert('Please select a team member to assign');
                    return;
                  }
                  // Here you would call the API to assign the complaint
                  console.log('Assigning complaint', selectedComplaint._id, 'to user', assignToUserId);
                  setShowAssignModal(false);
                  setAssignToUserId('');
                  // TODO: Call assignComplaint API
                }}
                style={{
                  background: '#28a745',
                  color: 'white',
                  border: 'none',
                  padding: '0.8rem 2rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '1rem',
                  fontWeight: '600'
                }}
              >
                Assign
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
