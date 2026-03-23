// ============================================
// DASHBOARD CARD COMPONENT
// ============================================
// Reusable card component for dashboard widgets

const DashboardCard = ({ title, value, icon, color }) => {
  return (
    <div className={`dashboard-card ${color}`}>
      <div className="card-icon">{icon}</div>
      <div className="card-content">
        <h3>{value}</h3>
        <p>{title}</p>
      </div>
    </div>
  );
};

export default DashboardCard;
