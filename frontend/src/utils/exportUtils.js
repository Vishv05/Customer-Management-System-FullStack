/**
 * Export complaints data to CSV
 */
export const exportComplaintsToCSV = (complaints, filename = 'complaints') => {
  if (!complaints || complaints.length === 0) {
    alert('No complaints to export');
    return;
  }

  // Define CSV headers
  const headers = [
    'ID',
    'Title',
    'Category',
    'Priority',
    'Status',
    'Customer Name',
    'Customer Email',
    'Platform',
    'Created At',
    'Admin Notes'
  ];

  // Map complaints data to CSV rows
  const rows = complaints.map(complaint => [
    complaint._id || '',
    complaint.title || '',
    complaint.category || '',
    complaint.priority || '',
    complaint.status || '',
    complaint.customerName || '',
    complaint.customerEmail || '',
    complaint.platform || '',
    new Date(complaint.createdAt).toLocaleString() || '',
    complaint.adminNotes || ''
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map(row => 
      row.map(cell => {
        // Escape quotes and wrap in quotes if contains comma
        const escaped = String(cell).replace(/"/g, '""');
        return escaped.includes(',') ? `"${escaped}"` : escaped;
      }).join(',')
    )
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

/**
 * Export customers data to CSV
 */
export const exportCustomersToCSV = (customers, filename = 'customers') => {
  if (!customers || customers.length === 0) {
    alert('No customers to export');
    return;
  }

  // Define CSV headers
  const headers = [
    'ID',
    'Name',
    'Email',
    'Phone',
    'Status',
    'Created At'
  ];

  // Map customers data to CSV rows
  const rows = customers.map(customer => [
    customer._id || '',
    customer.name || '',
    customer.email || '',
    customer.phone || '',
    customer.status || '',
    new Date(customer.createdAt).toLocaleString() || ''
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map(row => 
      row.map(cell => {
        const escaped = String(cell).replace(/"/g, '""');
        return escaped.includes(',') ? `"${escaped}"` : escaped;
      }).join(',')
    )
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export default {
  exportComplaintsToCSV,
  exportCustomersToCSV
};
