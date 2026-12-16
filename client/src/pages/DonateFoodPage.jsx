import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { UploadCloud, Save, ArrowLeft } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';
import { donationAPI, getApiErrorMessage } from '../services/api';
import {
  FOOD_CATEGORIES,
  resolveImageUrl,
  toDateTimeLocalValue,
} from '../utils/formatters';
import fallbackFoodImg from '../assets/fallback-food.svg';

const DonateFoodPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const isEditing = Boolean(editId);

  const [formData, setFormData] = useState({
    foodName: '',
    category: 'Cooked Meals',
    description: '',
    quantity: '',
    servings: '',
    preparationDate: toDateTimeLocalValue(new Date()),
    expiryDate: toDateTimeLocalValue(new Date(Date.now() + 8 * 60 * 60 * 1000)),
    pickupAddress: '',
    city: user?.location || '',
    contactInfo: user?.phone || '',
    pickupInstructions: '',
    status: 'Available',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [loadingExisting, setLoadingExisting] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setFormData({
        foodName: '',
        category: 'Cooked Meals',
        description: '',
        quantity: '',
        servings: '',
        preparationDate: toDateTimeLocalValue(new Date()),
        expiryDate: toDateTimeLocalValue(new Date(Date.now() + 8 * 60 * 60 * 1000)),
        pickupAddress: '',
        city: user?.location || '',
        contactInfo: user?.phone || '',
        pickupInstructions: '',
        status: 'Available',
      });
      setImageFile(null);
      setPreviewUrl('');
      setErrors({});
      setLoadingExisting(false);
      return;
    }

    const loadDonation = async () => {
      try {
        const { data } = await donationAPI.getById(editId);
        const d = data.donation;
        if (!d) return;

        setFormData({
          foodName: d.foodName || '',
          category: d.category || 'Cooked Meals',
          description: d.description || '',
          quantity: d.quantity || '',
          servings: String(d.servings || ''),
          preparationDate: toDateTimeLocalValue(d.preparationDate),
          expiryDate: toDateTimeLocalValue(d.expiryDate),
          pickupAddress: d.pickupAddress || '',
          city: d.city || '',
          contactInfo: d.contactInfo || '',
          pickupInstructions: d.pickupInstructions || '',
          status: d.status || 'Available',
        });
        if (d.image) {
          setPreviewUrl(resolveImageUrl(d.image, fallbackFoodImg));
        }
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Could not load donation for editing.'));
        navigate('/my-donations');
      } finally {
        setLoadingExisting(false);
      }
    };

    loadDonation();
  }, [editId, isEditing, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast.error('Please upload a JPG, PNG, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be 5 MB or smaller.');
      return;
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const validate = () => {
    const next = {};
    if (!formData.foodName.trim() || formData.foodName.trim().length < 2) {
      next.foodName = 'Food name is required (min 2 characters).';
    }
    if (!formData.description.trim() || formData.description.trim().length < 10) {
      next.description = 'Description must be at least 10 characters.';
    }
    if (!formData.quantity.trim()) {
      next.quantity = 'Quantity is required (e.g., 15 boxes, 5 kg).';
    }
    const servingsNum = Number(formData.servings);
    if (!formData.servings || Number.isNaN(servingsNum) || servingsNum < 1) {
      next.servings = 'Enter a valid number of people served (minimum 1).';
    }
    if (!formData.preparationDate) {
      next.preparationDate = 'Preparation date and time is required.';
    }
    if (!formData.expiryDate) {
      next.expiryDate = 'Expiry / Best Before date is required.';
    }
    if (formData.preparationDate && formData.expiryDate) {
      const prep = new Date(formData.preparationDate);
      const exp = new Date(formData.expiryDate);
      if (exp <= prep) {
        next.expiryDate = 'Expiry date must be after the preparation date.';
      } else if (!isEditing && exp <= new Date()) {
        next.expiryDate = 'Food safety rule: Expiry date must be in the future.';
      }
    }
    if (!formData.pickupAddress.trim()) {
      next.pickupAddress = 'Pickup address is required.';
    }
    if (!formData.city.trim()) {
      next.city = 'City is required.';
    }
    if (!formData.contactInfo.trim()) {
      next.contactInfo = 'Contact phone or email is required.';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fix the highlighted form fields.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('foodName', formData.foodName.trim());
      payload.append('category', formData.category);
      payload.append('description', formData.description.trim());
      payload.append('quantity', formData.quantity.trim());
      payload.append('servings', String(Number(formData.servings)));
      payload.append('preparationDate', new Date(formData.preparationDate).toISOString());
      payload.append('expiryDate', new Date(formData.expiryDate).toISOString());
      payload.append('pickupAddress', formData.pickupAddress.trim());
      payload.append('city', formData.city.trim());
      payload.append('contactInfo', formData.contactInfo.trim());
      payload.append('pickupInstructions', formData.pickupInstructions.trim());

      if (isEditing) {
        payload.append('status', formData.status);
      }
      if (imageFile) {
        payload.append('image', imageFile);
      }

      if (isEditing) {
        await donationAPI.update(editId, payload);
        toast.success('Food donation updated successfully!');
      } else {
        await donationAPI.create(payload);
        toast.success('Food donation published successfully!');
      }
      navigate('/my-donations');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to save donation.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.7rem', color: 'var(--primary-green)' }}>
            {isEditing ? 'Edit Food Donation' : 'Donate Surplus Food'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginTop: 4 }}>
            Provide accurate preparation, expiry, and pickup details to ensure safe food sharing.
          </p>
        </div>

        <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Back
        </button>
      </div>

      {loadingExisting ? (
        <LoadingSpinner text="Loading donation details..." />
      ) : (
        <form onSubmit={handleSubmit} noValidate className="card" style={{ padding: 28 }}>
          <div className="grid-2" style={{ gap: 20 }}>
            <div className="form-group">
              <label htmlFor="foodName" className="form-label">
                Food Name <span className="required">*</span>
              </label>
              <input
                id="foodName"
                name="foodName"
                type="text"
                className={`form-control ${errors.foodName ? 'is-invalid' : ''}`}
                placeholder="e.g., Fresh Vegetable Pulao & Raita"
                value={formData.foodName}
                onChange={handleChange}
              />
              {errors.foodName && <span className="form-error">{errors.foodName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="category" className="form-label">
                Food Category <span className="required">*</span>
              </label>
              <select
                id="category"
                name="category"
                className="form-control"
                value={formData.category}
                onChange={handleChange}
              >
                {FOOD_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: 18 }}>
            <label htmlFor="description" className="form-label">
              Food Description <span className="required">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              className={`form-control ${errors.description ? 'is-invalid' : ''}`}
              placeholder="Describe ingredients, dietary type (Veg / Non-Veg), packaging, and storage condition..."
              value={formData.description}
              onChange={handleChange}
            />
            {errors.description && <span className="form-error">{errors.description}</span>}
          </div>

          <div className="grid-2" style={{ gap: 20, marginTop: 18 }}>
            <div className="form-group">
              <label htmlFor="quantity" className="form-label">
                Quantity <span className="required">*</span>
              </label>
              <input
                id="quantity"
                name="quantity"
                type="text"
                className={`form-control ${errors.quantity ? 'is-invalid' : ''}`}
                placeholder="e.g., 20 meal boxes / 8 kg"
                value={formData.quantity}
                onChange={handleChange}
              />
              {errors.quantity && <span className="form-error">{errors.quantity}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="servings" className="form-label">
                Number of People Served <span className="required">*</span>
              </label>
              <input
                id="servings"
                name="servings"
                type="number"
                min="1"
                className={`form-control ${errors.servings ? 'is-invalid' : ''}`}
                placeholder="e.g., 25"
                value={formData.servings}
                onChange={handleChange}
              />
              {errors.servings && <span className="form-error">{errors.servings}</span>}
            </div>
          </div>

          <div className="grid-2" style={{ gap: 20, marginTop: 18 }}>
            <div className="form-group">
              <label htmlFor="preparationDate" className="form-label">
                Food Preparation Date &amp; Time <span className="required">*</span>
              </label>
              <input
                id="preparationDate"
                name="preparationDate"
                type="datetime-local"
                className={`form-control ${errors.preparationDate ? 'is-invalid' : ''}`}
                value={formData.preparationDate}
                onChange={handleChange}
              />
              {errors.preparationDate && (
                <span className="form-error">{errors.preparationDate}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="expiryDate" className="form-label">
                Expiry Date / Best Before <span className="required">*</span>
              </label>
              <input
                id="expiryDate"
                name="expiryDate"
                type="datetime-local"
                className={`form-control ${errors.expiryDate ? 'is-invalid' : ''}`}
                value={formData.expiryDate}
                onChange={handleChange}
              />
              {errors.expiryDate && <span className="form-error">{errors.expiryDate}</span>}
            </div>
          </div>

          <div className="grid-2" style={{ gap: 20, marginTop: 18 }}>
            <div className="form-group">
              <label htmlFor="pickupAddress" className="form-label">
                Pickup Address <span className="required">*</span>
              </label>
              <input
                id="pickupAddress"
                name="pickupAddress"
                type="text"
                className={`form-control ${errors.pickupAddress ? 'is-invalid' : ''}`}
                placeholder="Street, landmark, building name"
                value={formData.pickupAddress}
                onChange={handleChange}
              />
              {errors.pickupAddress && <span className="form-error">{errors.pickupAddress}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="city" className="form-label">
                City <span className="required">*</span>
              </label>
              <input
                id="city"
                name="city"
                type="text"
                className={`form-control ${errors.city ? 'is-invalid' : ''}`}
                placeholder="e.g., Bengaluru"
                value={formData.city}
                onChange={handleChange}
              />
              {errors.city && <span className="form-error">{errors.city}</span>}
            </div>
          </div>

          <div className="grid-2" style={{ gap: 20, marginTop: 18 }}>
            <div className="form-group">
              <label htmlFor="contactInfo" className="form-label">
                Contact Information <span className="required">*</span>
              </label>
              <input
                id="contactInfo"
                name="contactInfo"
                type="text"
                className={`form-control ${errors.contactInfo ? 'is-invalid' : ''}`}
                placeholder="Phone number or email for pickup coordination"
                value={formData.contactInfo}
                onChange={handleChange}
              />
              {errors.contactInfo && <span className="form-error">{errors.contactInfo}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="pickupInstructions" className="form-label">
                Pickup Instructions
              </label>
              <input
                id="pickupInstructions"
                name="pickupInstructions"
                type="text"
                className="form-control"
                placeholder="e.g., Call 15 mins prior, bring insulated bags"
                value={formData.pickupInstructions}
                onChange={handleChange}
              />
            </div>
          </div>

          {isEditing && (
            <div className="form-group" style={{ marginTop: 18, maxWidth: 280 }}>
              <label htmlFor="status" className="form-label">
                Availability Status
              </label>
              <select
                id="status"
                name="status"
                className="form-control"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Available">Available</option>
                <option value="Reserved">Reserved</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          )}

          {/* Food Image Upload */}
          <div className="form-group" style={{ marginTop: 20 }}>
            <label htmlFor="foodImage" className="form-label">
              Food Image (JPG, PNG, WEBP &bull; Max 5 MB)
            </label>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 20,
                padding: 16,
                borderRadius: 'var(--radius-md)',
                border: '1.5px dashed #c8c4b8',
                backgroundColor: 'var(--bg-page)',
              }}
            >
              <label
                htmlFor="foodImage"
                className="btn btn-outline"
                style={{ cursor: 'pointer' }}
              >
                <UploadCloud size={18} />
                {imageFile ? 'Change Image' : 'Upload Food Photo'}
              </label>
              <input
                id="foodImage"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
              <span className="form-hint">
                {imageFile
                  ? `Selected: ${imageFile.name}`
                  : 'Optional: Upload a clear photo of the food packaging.'}
              </span>

              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="Food preview"
                  style={{
                    width: 110,
                    height: 80,
                    objectFit: 'cover',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-color)',
                  }}
                />
              )}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 12,
              marginTop: 26,
              paddingTop: 20,
              borderTop: '1px solid var(--border-color)',
            }}
          >
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => navigate('/my-donations')}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
              <Save size={18} />
              {submitting
                ? 'Saving Donation...'
                : isEditing
                ? 'Update Donation'
                : 'Publish Food Donation'}
            </button>
          </div>
        </form>
      )}
    </DashboardLayout>
  );
};

export default DonateFoodPage;
