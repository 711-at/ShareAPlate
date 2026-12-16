import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { LogIn, Mail, Lock, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage } from '../services/api';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectFrom = location.state?.from;

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!formData.password) {
      nextErrors.password = 'Password is required.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = await login({
        email: formData.email.trim(),
        password: formData.password,
      });
      toast.success(data.message || 'Logged in successfully!');
      if (redirectFrom) {
        navigate(redirectFrom, { replace: true });
      } else if (data.user?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Invalid credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (email) => {
    setFormData({ email, password: 'Demo@1234' });
    setErrors({});
  };

  return (
    <section className="section" style={{ paddingTop: 48, paddingBottom: 64 }}>
      <div className="container" style={{ maxWidth: 480 }}>
        <div className="card" style={{ padding: 32 }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div
              className="brand-icon"
              style={{ margin: '0 auto 12px', width: 46, height: 46 }}
            >
              <UtensilsCrossed size={22} />
            </div>
            <h1 style={{ fontSize: '1.65rem', color: 'var(--primary-green)' }}>Welcome Back</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 4 }}>
              Sign in to manage your ShareAPlate donations or requests
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="form-group">
              <label htmlFor="email" className="form-label">
                Email Address <span className="required">*</span>
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
              {errors.email && <span className="form-error">{errors.email}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password <span className="required">*</span>
              </label>
              <input
                id="password"
                name="password"
                type="password"
                className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
              />
              {errors.password && <span className="form-error">{errors.password}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 4 }}
              disabled={submitting}
            >
              <LogIn size={18} />
              {submitting ? 'Signing In...' : 'Log In'}
            </button>
          </form>

          {/* Optional Seeded Demo Shortcuts for Viva Demonstration */}
          <div
            style={{
              marginTop: 22,
              padding: 14,
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--bg-page)',
              border: '1px solid var(--border-color)',
            }}
          >
            <div
              style={{
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--primary-green)',
                marginBottom: 8,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Mail size={14} /> Quick Fill Seeded Demo Accounts (after running seed script):
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fillDemoAccount('donor@shareaplate.demo')}
              >
                Donor Demo
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fillDemoAccount('receiver@shareaplate.demo')}
              >
                Receiver Demo
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => fillDemoAccount('admin@shareaplate.demo')}
              >
                Admin Demo
              </button>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Lock size={12} /> Demo accounts are created only when you run <code>npm run seed</code>.
            </div>
          </div>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            New to ShareAPlate?{' '}
            <Link to="/register" style={{ color: 'var(--primary-green)', fontWeight: 600 }}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
