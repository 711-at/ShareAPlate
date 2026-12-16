import { Utensils } from 'lucide-react';

const EmptyState = ({
  icon: Icon = Utensils,
  title = 'Nothing here yet',
  description = 'No records match your current view.',
  action = null,
}) => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={26} />
      </div>
      <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-green)' }}>{title}</h3>
      <p style={{ color: 'var(--text-secondary)', maxWidth: 420, fontSize: '0.94rem' }}>
        {description}
      </p>
      {action && <div style={{ marginTop: 6 }}>{action}</div>}
    </div>
  );
};

export default EmptyState;
