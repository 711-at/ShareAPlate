import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import EmptyState from '../components/EmptyState';

const NotFoundPage = () => {
  return (
    <div className="container" style={{ padding: '72px 20px' }}>
      <EmptyState
        title="404 — Page Not Found"
        description="The page you are looking for does not exist or has been moved."
        action={
          <Link to="/" className="btn btn-primary">
            <Home size={16} />
            Return Home
          </Link>
        }
      />
    </div>
  );
};

export default NotFoundPage;
