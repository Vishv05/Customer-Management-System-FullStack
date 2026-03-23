// ============================================
// VIEW COMPLAINT PAGE
// ============================================
// Display detailed complaint information

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getComplaint, deleteComplaint } from '../services/api';
import ConfirmModal from '../components/ConfirmModal';

const ViewComplaint = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  const fetchComplaint = async () => {
    try {
      const response = await getComplaint(id);
      setComplaint(response.data.data);
    } catch (error) {
      console.error('Error fetching complaint:', error);
      alert('Failed to load complaint');
      navigate('/complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteComplaint(id);
      alert('Complaint deleted successfully');
      navigate('/complaints');
    } catch (error) {
      console.error('Error deleting complaint:', error);
      alert('Failed to delete complaint');
    }
  };

  const getPriorityClass = (priority) => {
    const classes = {
      'Low': 'priority-low',
      'Medium': 'priority-medium',
      'High': 'priority-high',
      'Critical': 'priority-critical'
    };
    return classes[priority] || '';
  };

  const getStatusClass = (status) => {
    const classes = {
      'Open': 'status-open',
      'In Progress': 'status-in-progress',
      'Resolved': 'status-resolved',
      'Closed': 'status-closed'
    };
    return classes[status] || '';
  };

  if (loading) {
    return <div className="loading-screen">Loading complaint...</div>;
  }

  if (!complaint) {
    return <div className="error-state">Complaint not found</div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Complaint Details</h1>
        <div className="button-group">
          <button onClick={() => navigate('/complaints')} className="btn-secondary">
            Back to List
          </button>
          <button onClick={() => navigate(`/complaints/edit/${id}`)} className="btn-primary">
            Edit Complaint
          </button>
          <button onClick={() => setShowDeleteModal(true)} className="btn-danger">
            Delete
          </button>
        </div>
      </div>

      <div className="view-container">
        {/* Complaint Information */}
        <div className="view-section">
          <h2>Complaint Information</h2>
          <div className="view-grid">
            <div className="view-item full-width">
              <label>Title</label>
              <p>{complaint.title}</p>
            </div>

            <div className="view-item full-width">
              <label>Description</label>
              <p className="description">{complaint.description}</p>
            </div>

            <div className="view-item">
              <label>Category</label>
              <p>{complaint.category}</p>
            </div>

            <div className="view-item">
              <label>Platform</label>
              <p>{complaint.platform}</p>
            </div>

            <div className="view-item">
              <label>Priority</label>
              <p>
                <span className={`badge ${getPriorityClass(complaint.priority)}`}>
                  {complaint.priority}
                </span>
              </p>
            </div>

            <div className="view-item">
              <label>Status</label>
              <p>
                <span className={`badge ${getStatusClass(complaint.status)}`}>
                  {complaint.status}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Customer Information */}
        <div className="view-section">
          <h2>Customer Information</h2>
          <div className="view-grid">
            <div className="view-item">
              <label>Name</label>
              <p>{complaint.customerName}</p>
            </div>

            <div className="view-item">
              <label>Email</label>
              <p>{complaint.customerEmail}</p>
            </div>

            <div className="view-item">
              <label>Phone</label>
              <p>{complaint.customerPhone || 'N/A'}</p>
            </div>
          </div>
        </div>

        {/* Resolution Details */}
        {complaint.resolution && (
          <div className="view-section">
            <h2>Resolution Details</h2>
            <div className="view-grid">
              <div className="view-item full-width">
                <label>Resolution</label>
                <p className="description">{complaint.resolution}</p>
              </div>

              {complaint.resolvedAt && (
                <div className="view-item">
                  <label>Resolved At</label>
                  <p>{new Date(complaint.resolvedAt).toLocaleString()}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Timestamps */}
        <div className="view-section">
          <h2>Timestamps</h2>
          <div className="view-grid">
            <div className="view-item">
              <label>Created At</label>
              <p>{new Date(complaint.createdAt).toLocaleString()}</p>
            </div>

            <div className="view-item">
              <label>Last Updated</label>
              <p>{new Date(complaint.updatedAt).toLocaleString()}</p>
            </div>

            {complaint.createdBy && (
              <div className="view-item">
                <label>Created By</label>
                <p>{complaint.createdBy.name} ({complaint.createdBy.email})</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <ConfirmModal
          title="Delete Complaint"
          message={`Are you sure you want to delete the complaint "${complaint.title}"? This action cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  );
};

export default ViewComplaint;
