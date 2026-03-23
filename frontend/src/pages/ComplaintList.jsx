// ============================================
// COMPLAINT LIST PAGE
// ============================================
// Display all complaints with search, filter, and actions

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getComplaints, deleteComplaint } from '../services/api';
import ConfirmModal from '../components/ConfirmModal';

const ComplaintList = () => {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [complaintToDelete, setComplaintToDelete] = useState(null);

  useEffect(() => {
    fetchComplaints();
  }, [search, statusFilter, priorityFilter]);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await getComplaints({ search, status: statusFilter, priority: priorityFilter });
      // Response structure: { success, count, total, page, pages, data: [...complaints] }
      setComplaints(response.data || []);
    } catch (error) {
      console.error('Error fetching complaints:', error);
      alert('Failed to load complaints');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (complaint) => {
    setComplaintToDelete(complaint);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await deleteComplaint(complaintToDelete._id);
      setShowDeleteModal(false);
      setComplaintToDelete(null);
      fetchComplaints();
      alert('Complaint deleted successfully');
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

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Complaints</h1>
        <button onClick={() => navigate('/complaints/add')} className="btn-primary">
          + Add Complaint
        </button>
      </div>

      {/* Search and Filters */}
      <div className="filters-container">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by title, description, or customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        
        <div className="filter-group">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Status</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>

          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="">All Priority</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>

          {(search || statusFilter || priorityFilter) && (
            <button
              onClick={() => {
                setSearch('');
                setStatusFilter('');
                setPriorityFilter('');
              }}
              className="btn-secondary"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Complaints Table */}
      <div className="table-container">
        {loading ? (
          <div className="loading-state">Loading complaints...</div>
        ) : complaints.length === 0 ? (
          <div className="empty-state">
            <h3>No complaints found</h3>
            <p>Start by adding a new complaint</p>
            <button onClick={() => navigate('/complaints/add')} className="btn-primary">
              + Add Complaint
            </button>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Customer</th>
                <th>Platform</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((complaint) => (
                <tr key={complaint._id}>
                  <td>
                    <strong>{complaint.title}</strong>
                    <br />
                    <small>{complaint.description.substring(0, 60)}...</small>
                  </td>
                  <td>
                    {complaint.customerName}
                    <br />
                    <small>{complaint.customerEmail}</small>
                  </td>
                  <td>{complaint.platform}</td>
                  <td>{complaint.category}</td>
                  <td>
                    <span className={`badge ${getPriorityClass(complaint.priority)}`}>
                      {complaint.priority}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${getStatusClass(complaint.status)}`}>
                      {complaint.status}
                    </span>
                  </td>
                  <td>{new Date(complaint.createdAt).toLocaleDateString()}</td>
                  <td className="actions-cell">
                    <button
                      onClick={() => navigate(`/complaints/view/${complaint._id}`)}
                      className="btn-view"
                      title="View"
                    >
                      👁️
                    </button>
                    <button
                      onClick={() => navigate(`/complaints/edit/${complaint._id}`)}
                      className="btn-edit"
                      title="Edit"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(complaint)}
                      className="btn-delete"
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <ConfirmModal
          title="Delete Complaint"
          message={`Are you sure you want to delete the complaint "${complaintToDelete?.title}"? This action cannot be undone.`}
          onConfirm={confirmDelete}
          onCancel={() => {
            setShowDeleteModal(false);
            setComplaintToDelete(null);
          }}
        />
      )}
    </div>
  );
};

export default ComplaintList;
