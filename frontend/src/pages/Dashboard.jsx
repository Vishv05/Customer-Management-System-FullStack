// ============================================
// USER/STUDENT DASHBOARD PAGE
// ============================================
// Personal dashboard for regular users with their own data

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  getCustomers, 
  getComplaints,
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead
} from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [allCustomers, setAllCustomers] = useState([]);
  const [allComplaints, setAllComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Notification state
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [showNotificationDetailsModal, setShowNotificationDetailsModal] = useState(false);

  useEffect(() => {
    fetchUserData();
    fetchNotifications();
    
    // Poll for new notifications every 30 seconds
    const interval = setInterval(() => {
      fetchNotifications();
      fetchUnreadCount();
    }, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const [customersRes, complaintsRes] = await Promise.all([
        getCustomers({ limit: 100 }),
        getComplaints({ limit: 100 }),
      ]);

      if (customersRes.success) {
        setAllCustomers(customersRes.data);
      }
      if (complaintsRes.success) {
        setAllComplaints(complaintsRes.data);
      }
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      const response = await getNotifications({ limit: 20 });
      if (response.success) {
        setNotifications(response.data || []);
        setUnreadCount(response.data?.filter(n => !n.isRead).length || 0);
        console.log('✅ Notifications fetched:', response.data);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await getUnreadNotificationCount();
      if (response.success) {
        setUnreadCount(response.unreadCount || response.data?.count || 0);
      }
    } catch (err) {
      console.error('Error fetching unread count:', err);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      const response = await markNotificationAsRead(notificationId);
      if (response.success) {
        setNotifications(prev =>
          prev.map(n =>
            n._id === notificationId ? { ...n, isRead: true, readAt: new Date() } : n
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error marking notification as read:', err);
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
    setShowNotificationDetailsModal(true);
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
      default:
        return '📢';
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const response = await markAllNotificationsAsRead();
      if (response.success) {
        setNotifications(prev =>
          prev.map(n => ({ ...n, isRead: true, readAt: new Date() }))
        );
        setUnreadCount(0);
      }
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const handleToggleNotificationPanel = () => {
    const nextState = !showNotificationPanel;
    setShowNotificationPanel(nextState);

    if (nextState) {
      fetchNotifications();
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Calculate statistics
  const totalCustomers = allCustomers.length;
  const activeCustomers = allCustomers.filter(c => c.status === 'Active').length;
  const inactiveCustomers = allCustomers.filter(c => c.status === 'Inactive').length;
  
  const totalComplaints = allComplaints.length;
  const openComplaints = allComplaints.filter(c => c.status === 'Open').length;
  const inProgressComplaints = allComplaints.filter(c => c.status === 'In Progress').length;
  const resolvedComplaints = allComplaints.filter(c => c.status === 'Resolved').length;
  const criticalComplaints = allComplaints.filter(c => c.priority === 'Critical').length;
  
  const recentCustomers = allCustomers.slice(0, 5);
  const recentComplaints = allComplaints.slice(0, 5);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="page-container">
      {/* Hero Section */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '2.5rem',
        borderRadius: '10px',
        marginBottom: '2rem',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
        position: 'relative',
      }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome, {user?.name}! 👋</h1>
        <p style={{ fontSize: '1rem', opacity: 0.9 }}>Your Personal Dashboard - Manage Customers & Complaints</p>
        
        {/* Profile & Notification Icons */}
        <div style={{
          position: 'absolute',
          top: '2rem',
          right: '2rem',
          display: 'flex',
          gap: '1rem',
        }}>
          {/* Profile Link */}
          <Link to="/profile" style={{
            cursor: 'pointer',
            fontSize: '1.5rem',
            background: 'rgba(255, 255, 255, 0.2)',
            padding: '0.8rem',
            borderRadius: '50%',
            transition: 'all 0.3s ease',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '45px',
            height: '45px',
          }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
              e.currentTarget.style.transform = 'scale(1.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
              e.currentTarget.style.transform = 'scale(1)';
            }}
            title="View Profile"
          >
            👤
          </Link>

          {/* Notification Bell */}
        <div
          onClick={handleToggleNotificationPanel}
          style={{
            cursor: 'pointer',
            fontSize: '1.5rem',
            background: 'rgba(255, 255, 255, 0.2)',
            padding: '0.8rem',
            borderRadius: '50%',
            transition: 'all 0.3s ease',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '45px',
            height: '45px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
            e.currentTarget.style.transform = 'scale(1.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)';
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          🔔
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '0',
              right: '0',
              background: '#ff4444',
              color: 'white',
              borderRadius: '50%',
              width: '1.5rem',
              height: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 'bold',
              border: '2px solid white',
            }}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </div>
      </div>
      </div>

      {/* Notification Panel */}
      {showNotificationPanel && (
        <div style={{
          position: 'fixed',
          top: '5rem',
          right: '2rem',
          width: '400px',
          maxHeight: '70vh',
          background: 'white',
          borderRadius: '10px',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
          zIndex: 1000,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}>
          {/* Panel Header */}
          <div style={{
            padding: '1rem 1.5rem',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Notifications</h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {unreadCount > 0 && (
                <button
                  onClick={handleMarkAllAsRead}
                  style={{
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: 'none',
                    color: 'white',
                    padding: '0.4rem 0.8rem',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                  }}
                >
                  Mark all read
                </button>
              )}
              <button
                onClick={() => setShowNotificationPanel(false)}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: 'none',
                  color: 'white',
                  padding: '0.4rem 0.8rem',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                }}
              >
                ✕
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1rem',
          }}>
            {notifications.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '3rem 1rem',
                color: '#999',
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔔</div>
                <p>No notifications yet</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  onClick={() => handleNotificationClick(notification)}
                  style={{
                    padding: '1rem',
                    marginBottom: '0.5rem',
                    borderRadius: '8px',
                    background: notification.isRead ? '#f9f9f9' : '#e3f2fd',
                    border: `2px solid ${notification.isRead ? '#e0e0e0' : '#2196f3'}`,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = notification.isRead ? '#f1f5f9' : '#bbdefb';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = notification.isRead ? '#f9f9f9' : '#e3f2fd';
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'start',
                    marginBottom: '0.5rem',
                  }}>
                    <div style={{
                      fontWeight: notification.isRead ? '500' : '700',
                      color: notification.isRead ? '#666' : '#1976d2',
                      fontSize: '0.95rem',
                    }}>
                      {getNotificationIcon(notification.type)}{' '}
                      {notification.title}
                    </div>
                    {!notification.isRead && (
                      <div style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: '#2196f3',
                      }}></div>
                    )}
                  </div>
                  <div style={{
                    fontSize: '0.9rem',
                    color: notification.isRead ? '#666' : '#333',
                    marginBottom: '0.5rem',
                  }}>
                    {notification.message}
                  </div>
                  <div style={{
                    fontSize: '0.75rem',
                    color: '#999',
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}>
                    <span>{new Date(notification.createdAt).toLocaleString()}</span>
                    {notification.isRead && (
                      <span>✓ Read</span>
                    )}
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
            background: 'rgba(15, 23, 42, 0.45)',
            zIndex: 1100,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '1rem',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '560px',
              background: 'white',
              borderRadius: '12px',
              boxShadow: '0 22px 48px rgba(0,0,0,0.25)',
              border: '1px solid #e2e8f0',
              overflow: 'hidden',
            }}
          >
            <div style={{
              padding: '1rem 1.2rem',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>Notification Details</div>
              <button
                onClick={() => setShowNotificationDetailsModal(false)}
                style={{
                  border: 'none',
                  background: 'rgba(255, 255, 255, 0.25)',
                  color: 'white',
                  borderRadius: '6px',
                  padding: '0.35rem 0.65rem',
                  cursor: 'pointer',
                  fontWeight: 700,
                }}
              >
                ✕
              </button>
            </div>

            <div style={{ padding: '1rem 1.2rem 1.2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.6rem' }}>
                <span>{getNotificationIcon(selectedNotification.type)}</span>
                <div style={{ fontWeight: 700, color: '#1e293b', fontSize: '1rem' }}>{selectedNotification.title}</div>
                <span style={{
                  marginLeft: 'auto',
                  borderRadius: '999px',
                  padding: '0.2rem 0.55rem',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  background: selectedNotification.isRead ? '#e8f5e9' : '#e3f2fd',
                  color: selectedNotification.isRead ? '#1b5e20' : '#0d47a1',
                }}>
                  {selectedNotification.isRead ? 'Read' : 'Unread'}
                </span>
              </div>

              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                padding: '0.8rem 0.9rem',
                color: '#334155',
                lineHeight: 1.5,
                marginBottom: '0.9rem',
              }}>
                {selectedNotification.message}
              </div>

              <div style={{ display: 'grid', gap: '0.45rem', fontSize: '0.86rem', color: '#475569' }}>
                <div><strong style={{ color: '#1f2937' }}>Type:</strong> {selectedNotification.type}</div>
                <div><strong style={{ color: '#1f2937' }}>Created:</strong> {new Date(selectedNotification.createdAt).toLocaleString()}</div>
                {selectedNotification.readAt && (
                  <div><strong style={{ color: '#1f2937' }}>Read At:</strong> {new Date(selectedNotification.readAt).toLocaleString()}</div>
                )}
                <div>
                  <strong style={{ color: '#1f2937' }}>Complaint Status:</strong>{' '}
                  {selectedNotification.relatedComplaintId?.status || 'Status not available'}
                </div>
                {selectedNotification.relatedComplaintId?.title && (
                  <div><strong style={{ color: '#1f2937' }}>Complaint Title:</strong> {selectedNotification.relatedComplaintId.title}</div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}

      {/* Key Statistics */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2.5rem',
      }}>
        {/* Customers Card */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
        }}>
          <div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '0.5rem' }}>Total Customers</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{totalCustomers}</div>
          <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
            {activeCustomers} Active | {inactiveCustomers} Inactive
          </div>
        </div>

        {/* Complaints Card */}
        <div style={{
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
          color: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          boxShadow: '0 4px 15px rgba(245, 87, 108, 0.3)',
        }}>
          <div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '0.5rem' }}>Total Complaints</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{totalComplaints}</div>
          <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
            {openComplaints} Open | {resolvedComplaints} Resolved
          </div>
        </div>

        {/* In Progress Card */}
        <div style={{
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
          color: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          boxShadow: '0 4px 15px rgba(79, 172, 254, 0.3)',
        }}>
          <div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '0.5rem' }}>In Progress</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{inProgressComplaints}</div>
          <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
            {criticalComplaints} Critical Issues
          </div>
        </div>

        {/* Resolved Card */}
        <div style={{
          background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
          color: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          boxShadow: '0 4px 15px rgba(67, 233, 123, 0.3)',
        }}>
          <div style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '0.5rem' }}>Resolved</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{resolvedComplaints}</div>
          <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>
            {Math.round((resolvedComplaints / (totalComplaints || 1)) * 100)}% Resolution Rate
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
        {/* Recent Customers */}
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: '600' }}>Recently Added Customers</h2>
            <Link to="/customers" style={{ color: '#667eea', textDecoration: 'none', fontSize: '0.9rem' }}>
              View All →
            </Link>
          </div>

          {recentCustomers.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '2rem',
              color: '#666',
              background: '#f9f9f9',
              borderRadius: '6px',
            }}>
              <p style={{ marginBottom: '1rem' }}>No customers added yet</p>
              <Link to="/customers/add" style={{
                display: 'inline-block',
                background: '#667eea',
                color: 'white',
                padding: '0.6rem 1.2rem',
                borderRadius: '5px',
                textDecoration: 'none',
              }}>
                + Add Customer
              </Link>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '0.9rem',
              }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #eee' }}>
                    <th style={{ textAlign: 'left', padding: '0.8rem 0', fontWeight: '600', color: '#333' }}>Name</th>
                    <th style={{ textAlign: 'left', padding: '0.8rem 0', fontWeight: '600', color: '#333' }}>Status</th>
                    <th style={{ textAlign: 'left', padding: '0.8rem 0', fontWeight: '600', color: '#333' }}>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentCustomers.map((customer) => (
                    <tr key={customer._id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '0.8rem 0' }}>
                        <Link to={`/customers/view/${customer._id}`} style={{
                          color: '#667eea',
                          textDecoration: 'none',
                        }}>
                          {customer.name}
                        </Link>
                      </td>
                      <td style={{ padding: '0.8rem 0' }}>
                        <span style={{
                          padding: '0.3rem 0.8rem',
                          borderRadius: '4px',
                          fontSize: '0.85rem',
                          fontWeight: '500',
                          background: customer.status === 'Active' ? '#d4edda' : '#f8d7da',
                          color: customer.status === 'Active' ? '#155724' : '#721c24',
                        }}>
                          {customer.status}
                        </span>
                      </td>
                      <td style={{ padding: '0.8rem 0', color: '#666' }}>{formatDate(customer.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Complaints */}
        <div style={{
          background: 'white',
          padding: '1.5rem',
          borderRadius: '8px',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.08)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: '600' }}>Recent Complaints</h2>
            <Link to="/complaints" style={{ color: '#f5576c', textDecoration: 'none', fontSize: '0.9rem' }}>
              View All →
            </Link>
          </div>

          {recentComplaints.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '2rem',
              color: '#666',
              background: '#f9f9f9',
              borderRadius: '6px',
            }}>
              <p style={{ marginBottom: '1rem' }}>No complaints filed yet</p>
              <Link to="/complaints/add" style={{
                display: 'inline-block',
                background: '#f5576c',
                color: 'white',
                padding: '0.6rem 1.2rem',
                borderRadius: '5px',
                textDecoration: 'none',
              }}>
                + File Complaint
              </Link>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '0.9rem',
              }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #eee' }}>
                    <th style={{ textAlign: 'left', padding: '0.8rem 0', fontWeight: '600', color: '#333' }}>Title</th>
                    <th style={{ textAlign: 'left', padding: '0.8rem 0', fontWeight: '600', color: '#333' }}>Status</th>
                    <th style={{ textAlign: 'left', padding: '0.8rem 0', fontWeight: '600', color: '#333' }}>Priority</th>
                  </tr>
                </thead>
                <tbody>
                  {recentComplaints.map((complaint) => (
                    <tr key={complaint._id} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '0.8rem 0' }}>
                        <Link to={`/complaints/view/${complaint._id}`} style={{
                          color: '#f5576c',
                          textDecoration: 'none',
                        }}>
                          {complaint.title}
                        </Link>
                      </td>
                      <td style={{ padding: '0.8rem 0' }}>
                        <span style={{
                          padding: '0.3rem 0.8rem',
                          borderRadius: '4px',
                          fontSize: '0.85rem',
                          fontWeight: '500',
                          background: complaint.status === 'Resolved' ? '#d4edda' : complaint.status === 'Open' ? '#f8d7da' : '#fff3cd',
                          color: complaint.status === 'Resolved' ? '#155724' : complaint.status === 'Open' ? '#721c24' : '#856404',
                        }}>
                          {complaint.status}
                        </span>
                      </td>
                      <td style={{ padding: '0.8rem 0' }}>
                        <span style={{
                          padding: '0.3rem 0.8rem',
                          borderRadius: '4px',
                          fontSize: '0.85rem',
                          fontWeight: '500',
                          background: complaint.priority === 'Critical' ? '#f8d7da' : complaint.priority === 'High' ? '#fff3cd' : '#d1ecf1',
                          color: complaint.priority === 'Critical' ? '#721c24' : complaint.priority === 'High' ? '#856404' : '#0c5460',
                        }}>
                          {complaint.priority}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{
        background: '#f8f9fa',
        padding: '2rem',
        borderRadius: '8px',
        marginBottom: '2rem',
      }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '1.5rem' }}>Quick Actions</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem',
        }}>
          <Link to="/customers/add" style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '8px',
            textDecoration: 'none',
            color: '#333',
            border: '2px solid #667eea',
            textAlign: 'center',
            transition: 'all 0.3s',
            cursor: 'pointer',
          }} onMouseEnter={(e) => e.target.style.background = '#f0f4ff'}
             onMouseLeave={(e) => e.target.style.background = 'white'}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>➕</div>
            <div style={{ fontWeight: '600' }}>Add Customer</div>
            <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.5rem' }}>Create new record</div>
          </Link>

          <Link to="/customers" style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '8px',
            textDecoration: 'none',
            color: '#333',
            border: '2px solid #667eea',
            textAlign: 'center',
            transition: 'all 0.3s',
            cursor: 'pointer',
          }} onMouseEnter={(e) => e.target.style.background = '#f0f4ff'}
             onMouseLeave={(e) => e.target.style.background = 'white'}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📋</div>
            <div style={{ fontWeight: '600' }}>All Customers</div>
            <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.5rem' }}>View {totalCustomers} customers</div>
          </Link>

          <Link to="/complaints/add" style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '8px',
            textDecoration: 'none',
            color: '#333',
            border: '2px solid #f5576c',
            textAlign: 'center',
            transition: 'all 0.3s',
            cursor: 'pointer',
          }} onMouseEnter={(e) => e.target.style.background = '#ffe6e6'}
             onMouseLeave={(e) => e.target.style.background = 'white'}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📝</div>
            <div style={{ fontWeight: '600' }}>File Complaint</div>
            <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.5rem' }}>Register new complaint</div>
          </Link>

          <Link to="/complaints" style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '8px',
            textDecoration: 'none',
            color: '#333',
            border: '2px solid #f5576c',
            textAlign: 'center',
            transition: 'all 0.3s',
            cursor: 'pointer',
          }} onMouseEnter={(e) => e.target.style.background = '#ffe6e6'}
             onMouseLeave={(e) => e.target.style.background = 'white'}>
            <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📊</div>
            <div style={{ fontWeight: '600' }}>All Complaints</div>
            <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.5rem' }}>View {totalComplaints} complaints</div>
          </Link>
        </div>
      </div>

      {/* User Info Card */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '1.5rem',
        borderRadius: '8px',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '2rem',
      }}>
        <div>
          <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>Account Information</div>
          <div style={{ fontSize: '1.1rem', fontWeight: '600', marginTop: '0.5rem' }}>{user?.name}</div>
          <div style={{ fontSize: '0.9rem', marginTop: '0.3rem', opacity: 0.9 }}>{user?.email}</div>
        </div>
        <div>
          <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>Role</div>
          <div style={{
            fontSize: '1.1rem',
            fontWeight: '600',
            marginTop: '0.5rem',
            background: 'rgba(255, 255, 255, 0.2)',
            display: 'inline-block',
            padding: '0.4rem 0.8rem',
            borderRadius: '4px',
            textTransform: 'capitalize'
          }}>
            {user?.role}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
