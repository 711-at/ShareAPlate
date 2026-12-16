import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  LogIn,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSectionLink = (sectionId) => {
    setMobileOpen(false);
    if (location.pathname === '/') {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/#${sectionId}`);
  };

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={() => setMobileOpen(false)}>
          <span className="brand-icon">
            <UtensilsCrossed size={20} />
          </span>
          <span>ShareAPlate</span>
        </Link>

        <nav className="nav-links" aria-label="Primary Navigation">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Home
          </NavLink>
          <button
            type="button"
            onClick={() => handleSectionLink('about')}
            className="nav-link"
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          >
            About
          </button>
          <NavLink
            to="/available-food"
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            Available Food
          </NavLink>
          <button
            type="button"
            onClick={() => handleSectionLink('how-it-works')}
            className="nav-link"
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('contact')}
            className="nav-link"
            style={{ background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Contact
          </button>
        </nav>

        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link
                to={user?.role === 'admin' ? '/admin' : '/dashboard'}
                className="btn btn-outline btn-sm"
              >
                {user?.role === 'admin' ? <ShieldCheck size={16} /> : <LayoutDashboard size={16} />}
                {user?.role === 'admin' ? 'Admin Panel' : 'Dashboard'}
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-ghost btn-sm">
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                <LogIn size={16} />
                Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                <UserPlus size={16} />
                Register
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <div className={`mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        <NavLink to="/" className="nav-link" onClick={() => setMobileOpen(false)}>
          Home
        </NavLink>
        <button
          type="button"
          onClick={() => handleSectionLink('about')}
          className="nav-link"
          style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' }}
        >
          About
        </button>
        <NavLink to="/available-food" className="nav-link" onClick={() => setMobileOpen(false)}>
          Available Food
        </NavLink>
        <button
          type="button"
          onClick={() => handleSectionLink('how-it-works')}
          className="nav-link"
          style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' }}
        >
          How It Works
        </button>
        <button
          type="button"
          onClick={() => handleSectionLink('contact')}
          className="nav-link"
          style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' }}
        >
          Contact
        </button>

        <div style={{ display: 'flex', gap: 10, paddingTop: 8, borderTop: '1px solid var(--border-color)' }}>
          {isAuthenticated ? (
            <>
              <Link
                to={user?.role === 'admin' ? '/admin' : '/dashboard'}
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Dashboard
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="btn btn-outline btn-sm"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary btn-sm"
                style={{ flex: 1 }}
                onClick={() => setMobileOpen(false)}
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
