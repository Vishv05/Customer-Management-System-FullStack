// ============================================
// EDIT COMPLAINT PAGE
// ============================================
// Form to edit an existing complaint

import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getComplaint, updateComplaint } from '../services/api';

const EditComplaint = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    productCategory: 'Electronics',
    issueIn: 'Product',
    platform: 'Other',
    priority: 'Medium',
    status: 'Open',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    resolution: '',
  });

  const { title, description, productCategory, issueIn, platform, priority, status, customerName, customerEmail, customerPhone, resolution } = formData;

  // Fetch complaint data on mount
  useEffect(() => {
    const fetchComplaint = async () => {
      try {
        const response = await getComplaint(id);
        const complaint = response.data.data;
        setFormData({
          title: complaint.title,
          description: complaint.description,
          productCategory: complaint.productCategory || 'Electronics',
          issueIn: complaint.issueIn || complaint.category || 'Product',
          platform: complaint.platform,
          priority: complaint.priority,
          status: complaint.status,
          customerName: complaint.customerName,
          customerEmail: complaint.customerEmail,
          customerPhone: complaint.customerPhone || '',
          resolution: complaint.resolution || '',
        });
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch complaint');
      } finally {
        setFetching(false);
      }
    };

    fetchComplaint();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await updateComplaint(id, formData);
      alert('Complaint updated successfully!');
      navigate(`/complaints/view/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update complaint');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="loading-screen">Loading complaint...</div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Edit Complaint</h1>
        <button onClick={() => navigate(`/complaints/view/${id}`)} className="btn-secondary">
          Cancel
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="form-container">
        <form onSubmit={handleSubmit} className="customer-form">
          {/* Complaint Information */}
          <div className="form-section">
            <h2>Complaint Information</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="title">Complaint Title <span className="required">*</span></label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={title}
                  onChange={handleChange}
                  placeholder="Brief title of the complaint"
                  required
                  maxLength={200}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="description">Description <span className="required">*</span></label>
                <textarea
                  id="description"
                  name="description"
                  value={description}
                  onChange={handleChange}
                  placeholder="Detailed description of the complaint"
                  rows="5"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="productCategory">Category <span className="required">*</span></label>
                <select id="productCategory" name="productCategory" value={productCategory} onChange={handleChange} required>
                  <option value="Electronics">Electronics</option>
                  <option value="Clothing">Clothing</option>
                  <option value="Grocery">Grocery</option>
                  <option value="Beauty">Beauty & Personal Care</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Sports">Sports & Outdoors</option>
                  <option value="Books">Books & Media</option>
                  <option value="Toys">Toys & Games</option>
                  <option value="Home">Home & Kitchen</option>
                  <option value="Jewelry">Jewelry & Accessories</option>
                  <option value="Shoes">Shoes & Footwear</option>
                  <option value="Automotive">Automotive</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="issueIn">Issue In <span className="required">*</span></label>
                <select id="issueIn" name="issueIn" value={issueIn} onChange={handleChange} required>
                  <option value="Product">Product</option>
                  <option value="Service">Service</option>
                  <option value="Billing">Billing</option>
                  <option value="Technical">Technical</option>
                  <option value="Delivery">Delivery</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="platform">Platform <span className="required">*</span></label>
                <select id="platform" name="platform" value={platform} onChange={handleChange} required>
                  <option value="Amazon">Amazon</option>
                  <option value="Flipkart">Flipkart</option>
                  <option value="Meesho">Meesho</option>
                  <option value="Myntra">Myntra</option>
                  <option value="Ebay">Ebay</option>
                  <option value="Croma">Croma</option>
                  <option value="Vijay Sales">Vijay Sales</option>
                  <option value="Reliance Digital">Reliance Digital</option>
                  <option value="Snapdeal">Snapdeal</option>
                  <option value="Shopclues">Shopclues</option>
                  <option value="Paytm Mall">Paytm Mall</option>
                  <option value="Tata Cliq">Tata Cliq</option>
                  <option value="Ajio">Ajio</option>
                  <option value="Nykaa">Nykaa</option>
                  <option value="BigBasket">BigBasket</option>
                  <option value="Swiggy">Swiggy</option>
                  <option value="Zomato">Zomato</option>
                  <option value="Blinkit">Blinkit</option>
                  <option value="Zepto">Zepto</option>
                  <option value="Dunzo">Dunzo</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="priority">Priority <span className="required">*</span></label>
                <select id="priority" name="priority" value={priority} onChange={handleChange} required>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="status">Status <span className="required">*</span></label>
                <select id="status" name="status" value={status} onChange={handleChange} required>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>
          </div>

          {/* Customer Information */}
          <div className="form-section">
            <h2>Customer Information</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="customerName">Customer Name <span className="required">*</span></label>
                <input
                  type="text"
                  id="customerName"
                  name="customerName"
                  value={customerName}
                  onChange={handleChange}
                  placeholder="Enter customer name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="customerEmail">Customer Email <span className="required">*</span></label>
                <input
                  type="email"
                  id="customerEmail"
                  name="customerEmail"
                  value={customerEmail}
                  onChange={handleChange}
                  placeholder="customer@example.com"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="customerPhone">Customer Phone</label>
                <input
                  type="tel"
                  id="customerPhone"
                  name="customerPhone"
                  value={customerPhone}
                  onChange={handleChange}
                  placeholder="1234567890"
                />
              </div>
            </div>
          </div>

          {/* Resolution */}
          <div className="form-section">
            <h2>Resolution Details</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="resolution">Resolution Notes</label>
                <textarea
                  id="resolution"
                  name="resolution"
                  value={resolution}
                  onChange={handleChange}
                  placeholder="Enter resolution details"
                  rows="4"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button type="button" onClick={() => navigate(`/complaints/view/${id}`)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Updating...' : 'Update Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditComplaint;
