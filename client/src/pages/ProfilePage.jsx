import { useState } from 'react';
import { toast } from 'react-toastify';
import { Save, UserCircle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../hooks/useAuth';
import { userAPI, getApiErrorMessage } from '../services/api';

const ProfilePage = () => {
  const { user, updateUserLocal } = useAuth();
  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    location: user?.location || '',
    organizationName: user?.organizationName || '',
    currentPassword: '',
    newPassword: '',
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName.trim() || !formData.phone.trim() || !formData.location.trim()) {
      toast.error('Full name, phone number, and location are required.');
      return;
    }

    if (formData.newPassword && formData.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        fullName: formData.fullName.trim(),
        phone: formData.phone.trim(),
        location: formData.location.trim(),
        organizationName: formData.organizationName.trim(),
      };
      if (formData.newPassword) {
        payload.currentPassword = formData.currentPassword;
        payload.newPassword = formData.newPassword;
      }

      const { data } = await userAPI.updateProfile(payload);
      if (data.user) {
        updateUserLocal(data.user);
      }
      setFormData((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      toast.success(data.message || 'Profile updated!');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.7rem', color: 'var(--primary-green)' }}>My Profile</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginTop: 4 }}>
            Keep your contact information and password up to date.
          </p>
        </div>
      </div>

      <div className="card" style={{ padding: 28, maxWidth: 680 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            paddingBottom: 20,
            marginBottom: 20,
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <div className="stat-icon-box" style={{ width: 52, height: 52 }}>
            <UserCircle size={28} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.2rem' }}>{user?.fullName}</h2>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              {user?.email} &bull; <strong style={{ textTransform: 'capitalize' }}>{user?.role}</strong>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="form-group">
              <label htmlFor="fullName" className="form-label">
                Full Name <span className="required">*</span>
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                className="form-control"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone" className="form-label">
                Phone Number <span className="required">*</span>
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                className="form-control"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="grid-2" style={{ gap: 16 }}>
            <div className="form-group">
              <label htmlFor="location" className="form-label">
                City / Location <span className="required">*</span>
              </label>
              <input
                id="location"
                name="location"
                type="text"
                className="form-control"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="organizationName" className="form-label">
                Organization / NGO / Kitchen
              </label>
              <input
                id="organizationName"
                name="organizationName"
                type="text"
                className="form-control"
                value={formData.organizationName}
                onChange={handleChange}
              />
            </div>
          </div>

          <div
            style={{
              marginTop: 10,
              paddingTop: 16,
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>Change Password (Optional)</h3>
            <div className="grid-2" style={{ gap: 16 }}>
              <div className="form-group">
                <label htmlFor="currentPassword" className="form-label">
                  Current Password
                </label>
                <input
                  id="currentPassword"
                  name="currentPassword"
                  type="password"
                  className="form-control"
                  value={formData.currentPassword}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label htmlFor="newPassword" className="form-label">
                  New Password
                </label>
                <input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  className="form-control"
                  value={formData.newPassword}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={17} />
              {saving ? 'Saving Changes...' : 'Save Profile'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
