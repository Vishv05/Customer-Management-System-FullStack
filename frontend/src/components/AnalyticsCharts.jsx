import { useTheme } from '../context/ThemeContext';
import {
  PieChart, Pie, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';

const AnalyticsCharts = ({ complaints = [] }) => {
  const { isDarkMode } = useTheme();
  
  const chartBgColor = isDarkMode ? '#2d2d2d' : '#ffffff';
  const chartTextColor = isDarkMode ? '#b0b0b0' : '#666666';
  const chartAxisColor = isDarkMode ? '#3d3d3d' : '#eceff4';

  // Status distribution data
  const statusData = [
    { name: 'Open', value: complaints.filter(c => c.status === 'Open').length, color: '#ffb333' },
    { name: 'In Progress', value: complaints.filter(c => c.status === 'In Progress').length, color: '#667eea' },
    { name: 'Resolved', value: complaints.filter(c => c.status === 'Resolved').length, color: '#4caf50' },
    { name: 'Closed', value: complaints.filter(c => c.status === 'Closed').length, color: '#999999' },
  ].filter(item => item.value > 0);

  // Priority distribution data
  const priorityData = [
    { name: 'Low', value: complaints.filter(c => c.priority === 'Low').length, color: '#4caf50' },
    { name: 'Medium', value: complaints.filter(c => c.priority === 'Medium').length, color: '#ffb333' },
    { name: 'High', value: complaints.filter(c => c.priority === 'High').length, color: '#ff9800' },
    { name: 'Critical', value: complaints.filter(c => c.priority === 'Critical').length, color: '#f44336' },
  ].filter(item => item.value > 0);

  // Category distribution data
  const categoryData = {};
  complaints.forEach(complaint => {
    const category = complaint.category || 'Other';
    categoryData[category] = (categoryData[category] || 0) + 1;
  });

  const categoryChartData = Object.keys(categoryData).map(key => ({
    name: key,
    value: categoryData[key],
  }));

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
      gap: '2rem',
      margin: '2.5rem 0',
    }}>
      {/* Status Distribution Pie Chart */}
      {statusData.length > 0 && (
        <div style={{
          background: chartBgColor,
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: isDarkMode ? '0 4px 15px rgba(0,0,0,0.5)' : '0 4px 15px rgba(0,0,0,0.1)',
          border: `1px solid ${isDarkMode ? '#444444' : '#eceff4'}`
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: isDarkMode ? '#ffffff' : '#333', fontSize: '1.2rem' }}>
            📊 Complaint Status Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  background: chartBgColor,
                  border: `1px solid ${isDarkMode ? '#444444' : '#eceff4'}`,
                  color: isDarkMode ? '#ffffff' : '#333'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Priority Distribution Pie Chart */}
      {priorityData.length > 0 && (
        <div style={{
          background: chartBgColor,
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: isDarkMode ? '0 4px 15px rgba(0,0,0,0.5)' : '0 4px 15px rgba(0,0,0,0.1)',
          border: `1px solid ${isDarkMode ? '#444444' : '#eceff4'}`
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: isDarkMode ? '#ffffff' : '#333', fontSize: '1.2rem' }}>
            🎯 Priority Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={priorityData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {priorityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{
                  background: chartBgColor,
                  border: `1px solid ${isDarkMode ? '#444444' : '#eceff4'}`,
                  color: isDarkMode ? '#ffffff' : '#333'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Category Distribution Bar Chart */}
      {categoryChartData.length > 0 && (
        <div style={{
          background: chartBgColor,
          padding: '1.5rem',
          borderRadius: '12px',
          boxShadow: isDarkMode ? '0 4px 15px rgba(0,0,0,0.5)' : '0 4px 15px rgba(0,0,0,0.1)',
          border: `1px solid ${isDarkMode ? '#444444' : '#eceff4'}`,
          gridColumn: 'span 1'
        }}>
          <h3 style={{ margin: '0 0 1rem 0', color: isDarkMode ? '#ffffff' : '#333', fontSize: '1.2rem' }}>
            📂 Category Breakdown
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={categoryChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartAxisColor} />
              <XAxis dataKey="name" tick={{ fill: chartTextColor }} />
              <YAxis tick={{ fill: chartTextColor }} />
              <Tooltip 
                contentStyle={{
                  background: chartBgColor,
                  border: `1px solid ${isDarkMode ? '#444444' : '#eceff4'}`,
                  color: isDarkMode ? '#ffffff' : '#333'
                }}
              />
              <Bar dataKey="value" fill="#667eea" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Summary Stats */}
      <div style={{
        background: chartBgColor,
        padding: '1.5rem',
        borderRadius: '12px',
        boxShadow: isDarkMode ? '0 4px 15px rgba(0,0,0,0.5)' : '0 4px 15px rgba(0,0,0,0.1)',
        border: `1px solid ${isDarkMode ? '#444444' : '#eceff4'}`
      }}>
        <h3 style={{ margin: '0 0 1.5rem 0', color: isDarkMode ? '#ffffff' : '#333', fontSize: '1.2rem' }}>
          📈 Quick Stats
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div style={{
            background: isDarkMode ? '#1a1a1a' : '#f5f7fa',
            padding: '1rem',
            borderRadius: '8px',
            border: `1px solid ${isDarkMode ? '#3d3d3d' : '#eceff4'}`
          }}>
            <div style={{ fontSize: '0.85rem', color: chartTextColor }}>Total Complaints</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#667eea' }}>
              {complaints.length}
            </div>
          </div>
          <div style={{
            background: isDarkMode ? '#1a1a1a' : '#f5f7fa',
            padding: '1rem',
            borderRadius: '8px',
            border: `1px solid ${isDarkMode ? '#3d3d3d' : '#eceff4'}`
          }}>
            <div style={{ fontSize: '0.85rem', color: chartTextColor }}>Resolved</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#4caf50' }}>
              {complaints.filter(c => c.status === 'Resolved').length}
            </div>
          </div>
          <div style={{
            background: isDarkMode ? '#1a1a1a' : '#f5f7fa',
            padding: '1rem',
            borderRadius: '8px',
            border: `1px solid ${isDarkMode ? '#3d3d3d' : '#eceff4'}`
          }}>
            <div style={{ fontSize: '0.85rem', color: chartTextColor }}>In Progress</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#667eea' }}>
              {complaints.filter(c => c.status === 'In Progress').length}
            </div>
          </div>
          <div style={{
            background: isDarkMode ? '#1a1a1a' : '#f5f7fa',
            padding: '1rem',
            borderRadius: '8px',
            border: `1px solid ${isDarkMode ? '#3d3d3d' : '#eceff4'}`
          }}>
            <div style={{ fontSize: '0.85rem', color: chartTextColor }}>Critical</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#f44336' }}>
              {complaints.filter(c => c.priority === 'Critical').length}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsCharts;
