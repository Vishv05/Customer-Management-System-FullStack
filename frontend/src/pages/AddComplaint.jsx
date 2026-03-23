// ============================================
// ADD COMPLAINT PAGE
// ============================================
// Form to create a new complaint

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createComplaint } from '../services/api';

const AddComplaint = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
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

  const { title, description, productCategory, issueIn, platform, priority, customerName, customerEmail, customerPhone, resolution } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await createComplaint(formData);
      alert('Complaint created successfully!');
      navigate('/complaints');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Add New Complaint</h1>
        <button onClick={() => navigate('/complaints')} className="btn-secondary">
          Back to List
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
            </div>

            {/* Status is automatically set to 'Open' - Only admins can change status */}
            <div className="info-box" style={{ marginTop: '1rem', padding: '0.8rem', background: '#e3f2fd', borderLeft: '4px solid #2196f3', borderRadius: '4px' }}>
              <p style={{ margin: 0, color: '#0d47a1', fontSize: '0.9rem' }}>
                ℹ️ <strong>Note:</strong> Complaint status will be automatically set to <strong>"Open"</strong>. Admins will update the status as they work on your complaint.
              </p>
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

          {/* Resolution (Optional for new complaints) */}
          <div className="form-section">
            <h2>Resolution Details (Optional)</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="resolution">Resolution Notes</label>
                <textarea
                  id="resolution"
                  name="resolution"
                  value={resolution}
                  onChange={handleChange}
                  placeholder="Resolution details (can be added later)"
                  rows="3"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button type="button" onClick={() => navigate('/complaints')} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Creating...' : 'Create Complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddComplaint;
