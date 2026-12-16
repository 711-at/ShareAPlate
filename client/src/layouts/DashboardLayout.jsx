import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PlusCircle,
  PackageCheck,
  Utensils,
  ClipboardList,
  ShieldCheck,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const DashboardLayout = ({ children }) => {
  const { user } = useAuth();
  const role = user?.role;

  const navItems = [
    {
      to: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      roles: ['donor', 'receiver', 'admin'],
    },
    {
      to: '/available-food',
      label: 'Available Food',
      icon: Utensils,
      roles: ['donor', 'receiver', 'admin'],
    },
    {
      to: '/donate-food',
      label: 'Donate Food',
      icon: PlusCircle,
      roles: ['donor', 'admin'],
    },
    {
      to: '/my-donations',
      label: 'My Donations',
      icon: PackageCheck,
      roles: ['donor', 'admin'],
    },
    {
      to: '/my-requests',
      label: 'My Requests',
      icon: ClipboardList,
      roles: ['receiver', 'admin'],
    },
    {
      to: '/admin',
      label: 'Admin Panel',
      icon: ShieldCheck,
      roles: ['admin'],
    },
    {
      to: '/profile',
      label: 'My Profile',
      icon: UserCircle,
      roles: ['donor', 'receiver', 'admin'],
    },
  ].filter((item) => item.roles.includes(role));

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <div className="sidebar-user-box">
          <div
            style={{
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              fontWeight: 700,
              color: 'var(--secondary-green)',
              marginBottom: 4,
            }}
          >
            {role} Account
          </div>
          <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--primary-green)' }}>
            {user?.fullName}
          </div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            {user?.location}
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Dashboard Navigation">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/dashboard' || to === '/admin'}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="dashboard-content">{children}</main>
    </div>
  );
};

export default DashboardLayout;
