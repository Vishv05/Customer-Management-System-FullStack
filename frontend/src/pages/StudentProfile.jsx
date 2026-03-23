// ============================================
// STUDENT PROFILE PAGE
// ============================================
// Student can view their profile details and personal complaints

import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getComplaints } from '../services/api';

const StudentProfile = () => {
  const { user } = useAuth();
  const [myComplaints, setMyComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedComplaint, setExpandedComplaint] = useState(null);

  useEffect(() => {
    fetchMyComplaints();
  }, []);

  const fetchMyComplaints = async () => {
    try {
      setLoading(true);
      const response = await getComplaints({ limit: 100 });
      if (response.success) {
        // Filter complaints created by current user
        const userComplaints = response.data.filter(
          complaint => complaint.createdBy?._id === user?._id || 
                        complaint.customerEmail === user?.email
        );
        setMyComplaints(userComplaints);
      }
    } catch (err) {
      setError('Failed to load your complaints');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Open':
        return { bg: '#fff9c4', color: '#f57c00', label: 'Open' };
      case 'In Progress':
        return { bg: '#e3f2fd', color: '#2196f3', label: 'In Progress' };
      case 'Resolved':
        return { bg: '#e8f5e9', color: '#4caf50', label: 'Resolved' };
      case 'Closed':
        return { bg: '#e0e0e0', color: '#666', label: 'Closed' };
      default:
        return { bg: '#f5f5f5', color: '#999', label: status };
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical':
        return { bg: '#fee', color: '#c00' };
      case 'High':
        return { bg: '#ffe4e6', color: '#e91e63' };
      case 'Medium':
        return { bg: '#fff4e6', color: '#ff9800' };
      case 'Low':
        return { bg: '#e8f5e9', color: '#4caf50' };
      default:
        return { bg: '#f5f5f5', color: '#999' };
    }
  };

  // Calculate statistics
  const totalComplaints = myComplaints.length;
  const openComplaints = myComplaints.filter(c => c.status === 'Open').length;
  const inProgressComplaints = myComplaints.filter(c => c.status === 'In Progress').length;
  const resolvedComplaints = myComplaints.filter(c => c.status === 'Resolved').length;
  const closedComplaints = myComplaints.filter(c => c.status === 'Closed').length;
  const criticalComplaints = myComplaints.filter(c => c.priority === 'Critical').length;

  if (loading) {
    return <div className="loading">Loading your profile...</div>;
  }

  return (
    <div className="page-container">
      {/* Profile Header */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '3rem',
        borderRadius: '10px',
        marginBottom: '2rem',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '2rem',
        }}>
          {/* Avatar */}
          <div style={{
            width: '120px',
            height: '120px',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '3rem',
            fontWeight: 'bold',
            border: '3px solid white',
          }}>
            {user?.name?.charAt(0).toUpperCase() || '👤'}
          </div>

          {/* Profile Info */}
          <div>
            <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>
              {user?.name}
            </h1>
            <p style={{ fontSize: '1.1rem', opacity: 0.9, marginBottom: '0.5rem' }}>
              📧 {user?.email}
            </p>
            <p style={{ fontSize: '0.95rem', opacity: 0.8 }}>
              Role: <strong>{user?.role === 'student' ? 'User' : (user?.role || 'User').charAt(0).toUpperCase() + (user?.role || 'User').slice(1)}</strong> | 
              Member since <strong>{new Date(user?.createdAt).toLocaleDateString()}</strong>
            </p>
          </div>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Statistics Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem',
      }}>
        <div style={{
          background: '#fff3cd',
          borderLeft: '4px solid #ffc107',
          padding: '1.5rem',
          borderRadius: '8px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ff9800' }}>
            {totalComplaints}
          </div>
          <div style={{ color: '#666', marginTop: '0.5rem', fontSize: '0.9rem' }}>
            Total Complaints
          </div>
        </div>

        <div style={{
          background: '#fff9c4',
          borderLeft: '4px solid #f57c00',
          padding: '1.5rem',
          borderRadius: '8px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f57c00' }}>
            {openComplaints}
          </div>
          <div style={{ color: '#666', marginTop: '0.5rem', fontSize: '0.9rem' }}>
            Open
          </div>
        </div>

        <div style={{
          background: '#e3f2fd',
          borderLeft: '4px solid #2196f3',
          padding: '1.5rem',
          borderRadius: '8px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2196f3' }}>
            {inProgressComplaints}
          </div>
          <div style={{ color: '#666', marginTop: '0.5rem', fontSize: '0.9rem' }}>
            In Progress
          </div>
        </div>

        <div style={{
          background: '#e8f5e9',
          borderLeft: '4px solid #4caf50',
          padding: '1.5rem',
          borderRadius: '8px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#4caf50' }}>
            {resolvedComplaints + closedComplaints}
          </div>
          <div style={{ color: '#666', marginTop: '0.5rem', fontSize: '0.9rem' }}>
            Resolved/Closed
          </div>
        </div>

        <div style={{
          background: '#fee',
          borderLeft: '4px solid #c00',
          padding: '1.5rem',
          borderRadius: '8px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#c00' }}>
            {criticalComplaints}
          </div>
          <div style={{ color: '#666', marginTop: '0.5rem', fontSize: '0.9rem' }}>
            Critical
          </div>
        </div>
      </div>

      {/* My Complaints Section */}
      <div style={{
        background: 'white',
        borderRadius: '10px',
        padding: '2rem',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      }}>
        <h2 style={{
          fontSize: '1.8rem',
          fontWeight: '600',
          marginBottom: '1.5rem',
          color: '#333',
        }}>
          📋 My Complaints
        </h2>

        {myComplaints.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            color: '#999',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📝</div>
            <p>No complaints yet. Create one to get started!</p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gap: '1rem',
          }}>
            {myComplaints.map((complaint) => {
              const statusColor = getStatusColor(complaint.status);
              const priorityColor = getPriorityColor(complaint.priority);
              const isExpanded = expandedComplaint === complaint._id;

              return (
                <div
                  key={complaint._id}
                  style={{
                    border: '2px solid #e0e0e0',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    transition: 'all 0.3s ease',
                    boxShadow: isExpanded ? '0 5px 15px rgba(0,0,0,0.1)' : 'none',
                  }}
                >
                  {/* Complaint Header */}
                  <div
                    onClick={() => setExpandedComplaint(isExpanded ? null : complaint._id)}
                    style={{
                      padding: '1rem',
                      background: '#f9f9f9',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      transition: 'background 0.2s',
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#f0f0f0'}
                    onMouseLeave={(e) => e.currentTarget.style.background = '#f9f9f9'}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontWeight: '600',
                        fontSize: '1rem',
                        marginBottom: '0.5rem',
                        color: '#333',
                      }}>
                        {complaint.title}
                      </div>
                      <div style={{
                        display: 'flex',
                        gap: '1rem',
                        fontSize: '0.85rem',
                        color: '#666',
                        flexWrap: 'wrap',
                      }}>
                        <span>🏷️ {complaint.category}</span>
                        <span>📱 {complaint.platform}</span>
                        <span>📅 {formatDate(complaint.createdAt).split(',')[0]}</span>
                      </div>
                    </div>

                    <div style={{
                      display: 'flex',
                      gap: '0.8rem',
                      alignItems: 'center',
                    }}>
                      <span style={{
                        padding: '0.4rem 0.8rem',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        background: statusColor.bg,
                        color: statusColor.color,
                      }}>
                        {statusColor.label}
                      </span>

                      <span style={{
                        padding: '0.4rem 0.8rem',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        background: priorityColor.bg,
                        color: priorityColor.color,
                      }}>
                        {complaint.priority}
                      </span>

                      <span style={{
                        fontSize: '1.2rem',
                        transition: 'transform 0.3s',
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      }}>
                        ▼
                      </span>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div style={{
                      padding: '1.5rem',
                      borderTop: '1px solid #e0e0e0',
                      background: 'white',
                    }}>
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '1.5rem',
                        marginBottom: '1rem',
                      }}>
                        <div>
                          <label style={{ fontWeight: '600', color: '#666', fontSize: '0.9rem' }}>
                            Description
                          </label>
                          <p style={{
                            marginTop: '0.5rem',
                            color: '#333',
                            lineHeight: '1.6',
                            padding: '0.8rem',
                            background: '#f9f9f9',
                            borderRadius: '5px',
                          }}>
                            {complaint.description}
                          </p>
                        </div>

                        <div>
                          <label style={{ fontWeight: '600', color: '#666', fontSize: '0.9rem' }}>
                            Customer Details
                          </label>
                          <div style={{
                            marginTop: '0.5rem',
                            padding: '0.8rem',
                            background: '#f9f9f9',
                            borderRadius: '5px',
                            color: '#333',
                          }}>
                            <div>📝 {complaint.customerName}</div>
                            <div>📧 {complaint.customerEmail}</div>
                            {complaint.customerPhone && (
                              <div>📱 {complaint.customerPhone}</div>
                            )}
                          </div>
                        </div>
                      </div>

                      {complaint.resolution && (
                        <div style={{
                          background: '#e8f5e9',
                          padding: '1rem',
                          borderRadius: '5px',
                          borderLeft: '4px solid #4caf50',
                        }}>
                          <label style={{ fontWeight: '600', color: '#2e7d32', display: 'block', marginBottom: '0.5rem' }}>
                            ✅ Resolution
                          </label>
                          <p style={{ color: '#2e7d32', margin: 0 }}>
                            {complaint.resolution}
                          </p>
                        </div>
                      )}

                      {complaint.resolvedAt && (
                        <div style={{
                          marginTop: '1rem',
                          fontSize: '0.85rem',
                          color: '#999',
                        }}>
                          Resolved on: {formatDate(complaint.resolvedAt)}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentProfile;
