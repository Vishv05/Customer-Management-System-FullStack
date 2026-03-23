// ============================================
// VIEW CUSTOMER PAGE
// ============================================
// Display customer details in read-only mode

import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { getCustomerById } from '../services/api';

const ViewCustomer = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCustomer();
  }, [id]);

  const fetchCustomer = async () => {
    try {
      setLoading(true);
      const response = await getCustomerById(id);

      if (response.success) {
        setCustomer(response.data);
      }
    } catch (err) {
      setError('Failed to load customer data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return <div className="loading">Loading customer details...</div>;
  }

  if (error || !customer) {
    return (
      <div className="page-container">
        <div className="error-message">{error || 'Customer not found'}</div>
        <button onClick={() => navigate('/customers')} className="btn-secondary">
          Back to Customers
        </button>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Customer Details</h1>
          <p>View customer information</p>
        </div>
        <div className="header-actions">
          <Link to={`/customers/edit/${customer._id}`} className="btn-primary">
            ✏️ Edit Customer
          </Link>
        </div>
      </div>

      <div className="view-container">
        <div className="view-card">
          <div className="view-header">
            <h2>{customer.name}</h2>
            <span className={`badge badge-${customer.status.toLowerCase()}`}>
              {customer.status}
            </span>
          </div>

          <div className="view-section">
            <h3>Contact Information</h3>
            <div className="view-grid">
              <div className="view-item">
                <label>Email</label>
                <p>📧 {customer.email}</p>
              </div>
              <div className="view-item">
                <label>Phone</label>
                <p>📱 {customer.phone}</p>
              </div>
            </div>
          </div>

          {customer.address && (
            <div className="view-section">
              <h3>Address</h3>
              <div className="view-item">
                <p>📍 {customer.address}</p>
              </div>
            </div>
          )}

          <div className="view-section">
            <h3>Record Information</h3>
            <div className="view-grid">
              <div className="view-item">
                <label>Created Date</label>
                <p>{formatDate(customer.createdAt)}</p>
              </div>
              <div className="view-item">
                <label>Last Updated</label>
                <p>{formatDate(customer.updatedAt)}</p>
              </div>
              {customer.createdBy && (
                <div className="view-item">
                  <label>Created By</label>
                  <p>👤 {customer.createdBy.name}</p>
                </div>
              )}
            </div>
          </div>

          <div className="view-actions">
            <button onClick={() => navigate('/customers')} className="btn-secondary">
              ← Back to List
            </button>
            <Link to={`/customers/edit/${customer._id}`} className="btn-primary">
              Edit Customer
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewCustomer;
