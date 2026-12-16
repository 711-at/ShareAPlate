import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { UserPlus, UtensilsCrossed } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getApiErrorMessage } from '../services/api';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'donor',
    location: '',
    organizationName: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters.';
    }
    if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(formData.phone.trim())) {
      nextErrors.phone = 'Please enter a valid phone number (7-20 digits).';
    }
    if (formData.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (formData.confirmPassword !== formData.password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    if (!['donor', 'receiver'].includes(formData.role)) {
      nextErrors.role = 'Please select a valid role.';
    }
    if (!formData.location.trim()) {
      nextErrors.location = 'City / Location is required.';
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
      const data = await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        role: formData.role,
        location: formData.location.trim(),
        organizationName: formData.organizationName.trim(),
      });
      toast.success(data.message || 'Account created successfully!');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="section" style={{ paddingTop: 42, paddingBottom: 64 }}>
      <div className="container" style={{ maxWidth: 620 }}>
        <div className="card" style={{ padding: 32 }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div className="brand-icon" style={{ margin: '0 auto 12px', width: 46, height: 46 }}>
              <UtensilsCrossed size={22} />
            </div>
            <h1 style={{ fontSize: '1.65rem', color: 'var(--primary-green)' }}>
              Join ShareAPlate
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 4 }}>
              Register as a Food Donor or Receiver / NGO to help reduce food waste
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="grid-2" style={{ gap: 16 }}>
              <div className="form-group">
                <label htmlFor="fullName" className="form-label">
                  Full Name <span className="required">*</span>
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                  placeholder="e.g., Aarav Sharma"
                  value={formData.fullName}
                  onChange={handleChange}
                />
                {errors.fullName && <span className="form-error">{errors.fullName}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email Address <span className="required">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
                {errors.email && <span className="form-error">{errors.email}</span>}
              </div>
            </div>

            <div className="grid-2" style={{ gap: 16 }}>
              <div className="form-group">
                <label htmlFor="phone" className="form-label">
                  Phone Number <span className="required">*</span>
                </label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                  placeholder="+91 98765 43210"
                  value={formData.phone}
                  onChange={handleChange}
                />
                {errors.phone && <span className="form-error">{errors.phone}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="location" className="form-label">
                  City / Location <span className="required">*</span>
                </label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  className={`form-control ${errors.location ? 'is-invalid' : ''}`}
                  placeholder="e.g., Bengaluru"
                  value={formData.location}
                  onChange={handleChange}
                />
                {errors.location && <span className="form-error">{errors.location}</span>}
              </div>
            </div>

            <div className="grid-2" style={{ gap: 16 }}>
              <div className="form-group">
                <label htmlFor="role" className="form-label">
                  User Role <span className="required">*</span>
                </label>
                <select
                  id="role"
                  name="role"
                  className={`form-control ${errors.role ? 'is-invalid' : ''}`}
                  value={formData.role}
                  onChange={handleChange}
                >
                  <option value="donor">Donor (Share Surplus Food)</option>
                  <option value="receiver">Receiver / NGO (Request Food)</option>
                </select>
                {errors.role && <span className="form-error">{errors.role}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="organizationName" className="form-label">
                  Organization / Restaurant / NGO (Optional)
                </label>
                <input
                  id="organizationName"
                  name="organizationName"
                  type="text"
                  className="form-control"
                  placeholder="e.g., GreenLeaf Cafe / Hope NGO"
                  value={formData.organizationName}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="grid-2" style={{ gap: 16 }}>
              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  Password <span className="required">*</span>
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                />
                {errors.password && <span className="form-error">{errors.password}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">
                  Confirm Password <span className="required">*</span>
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                  placeholder="Re-enter password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
                {errors.confirmPassword && (
                  <span className="form-error">{errors.confirmPassword}</span>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: 6 }}
              disabled={submitting}
            >
              <UserPlus size={18} />
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary-green)', fontWeight: 600 }}>
              Log in here
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default RegisterPage;
