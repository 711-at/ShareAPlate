const StatCard = ({ icon: Icon, value, label, subtext }) => {
  return (
    <div className="card stat-card">
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
        {subtext && (
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
            {subtext}
          </div>
        )}
      </div>
      {Icon && (
        <div className="stat-icon-box">
          <Icon size={22} />
        </div>
      )}
    </div>
  );
};

export default StatCard;
