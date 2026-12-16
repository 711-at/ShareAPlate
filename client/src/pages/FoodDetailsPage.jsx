import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  ArrowLeft,
  CalendarClock,
  MapPin,
  Phone,
  User,
  Users,
  Package,
  AlertCircle,
  CheckCircle2,
  Send,
  Info,
} from 'lucide-react';
import { donationAPI, requestAPI, getApiErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import fallbackFoodImg from '../assets/fallback-food.svg';
import {
  formatDateTime,
  getStatusBadgeClass,
  getTimeRemaining,
  resolveImageUrl,
} from '../utils/formatters';

const FoodDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestForm, setRequestForm] = useState({
    requestedServings: '',
    pickupTime: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [requestSubmitted, setRequestSubmitted] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const { data } = await donationAPI.getById(id);
        setDonation(data.donation);
        if (data.donation?.servings) {
          setRequestForm((prev) => ({
            ...prev,
            requestedServings: String(data.donation.servings),
          }));
        }
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Could not load food details.'));
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id]);

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    if (!donation) return;

    const servingsNum = Number(requestForm.requestedServings);
    if (Number.isNaN(servingsNum) || servingsNum < 1 || servingsNum > donation.servings) {
      toast.error(`Requested servings must be between 1 and ${donation.servings}.`);
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await requestAPI.create({
        donationId: donation._id,
        requestedServings: servingsNum,
        pickupTime: requestForm.pickupTime.trim(),
        message: requestForm.message.trim(),
      });
      toast.success(data.message || 'Food request submitted!');
      setRequestSubmitted(true);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to submit food request.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '48px 20px' }}>
        <LoadingSpinner text="Loading food donation details..." />
      </div>
    );
  }

  if (!donation) {
    return (
      <div className="container" style={{ padding: '48px 20px' }}>
        <EmptyState
          title="Food donation not found"
          description="This listing may have been removed by the donor or administrator."
          action={
            <Link to="/available-food" className="btn btn-primary">
              Browse Available Food
            </Link>
          }
        />
      </div>
    );
  }

  const isExpired =
    donation.status === 'Expired' || new Date(donation.expiryDate).getTime() <= Date.now();
  const isOwner = user && donation.donor && user._id === donation.donor._id;
  const canRequest =
    isAuthenticated &&
    user?.role === 'receiver' &&
    !isOwner &&
    donation.status === 'Available' &&
    !isExpired;

  const imgSrc = resolveImageUrl(donation.image, fallbackFoodImg);

  return (
    <section className="section" style={{ paddingTop: 32, paddingBottom: 64 }}>
      <div className="container">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => navigate(-1)}
          style={{ marginBottom: 18 }}
        >
          <ArrowLeft size={16} />
          Back to Listings
        </button>

        <div className="grid-2" style={{ gap: 32, alignItems: 'start' }}>
          {/* Left Column: Image + Safety Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="card" style={{ overflow: 'hidden' }}>
              <img
                src={imgSrc}
                alt={donation.foodName}
                style={{ width: '100%', height: 360, objectFit: 'cover' }}
                onError={(e) => {
                  e.currentTarget.src = fallbackFoodImg;
                }}
              />
            </div>

            <div className="card" style={{ padding: 22 }}>
              <h3 style={{ fontSize: '1.08rem', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CalendarClock size={19} color="var(--primary-green)" />
                Food Safety &amp; Freshness Window
              </h3>
              <div style={{ display: 'grid', gap: 10, fontSize: '0.92rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Prepared On:</span>
                  <strong>{formatDateTime(donation.preparationDate)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Best Before / Expiry:</span>
                  <strong style={{ color: isExpired ? 'var(--danger)' : 'var(--primary-green)' }}>
                    {formatDateTime(donation.expiryDate)}
                  </strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Time Remaining:</span>
                  <span className={`badge ${isExpired ? 'badge-expired' : 'badge-available'}`}>
                    {getTimeRemaining(donation.expiryDate)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Full Details + Request Form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="card" style={{ padding: 26 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                <span className="badge badge-category">{donation.category}</span>
                <span className={getStatusBadgeClass(isExpired ? 'Expired' : donation.status)}>
                  {isExpired ? 'Expired' : donation.status}
                </span>
                {donation.isSampleData && (
                  <span className="badge badge-sample">Sample Demo Record</span>
                )}
              </div>

              <h1 style={{ fontSize: '1.8rem', color: 'var(--primary-green)', marginBottom: 12 }}>
                {donation.foodName}
              </h1>

              <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem', marginBottom: 20 }}>
                {donation.description}
              </p>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: 14,
                  padding: 16,
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-page)',
                  border: '1px solid var(--border-color)',
                  marginBottom: 20,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Package size={18} color="var(--secondary-green)" />
                  <div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>Quantity</div>
                    <div style={{ fontWeight: 600 }}>{donation.quantity}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Users size={18} color="var(--secondary-green)" />
                  <div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>People Served</div>
                    <div style={{ fontWeight: 600 }}>{donation.servings} servings</div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: '0.92rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
                  <MapPin size={18} color="var(--secondary-green)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Pickup Location:</strong> {donation.pickupAddress}, {donation.city}
                  </div>
                </div>

                {donation.pickupInstructions && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
                    <Info size={18} color="var(--secondary-green)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>Pickup Instructions:</strong> {donation.pickupInstructions}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
                  <User size={18} color="var(--secondary-green)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Donor:</strong>{' '}
                    {donation.donor?.organizationName || donation.donor?.fullName} (
                    {donation.donor?.location})
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
                  <Phone size={18} color="var(--secondary-green)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Contact:</strong> {donation.contactInfo}
                  </div>
                </div>
              </div>
            </div>

            {/* Request Food Box */}
            <div className="card" style={{ padding: 26 }}>
              <h2 style={{ fontSize: '1.2rem', color: 'var(--primary-green)', marginBottom: 12 }}>
                Request This Food Donation
              </h2>

              {isExpired ? (
                <div
                  style={{
                    padding: 14,
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--danger-soft)',
                    color: 'var(--danger)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: '0.92rem',
                  }}
                >
                  <AlertCircle size={18} />
                  <span>
                    Food safety notice: This donation has expired and cannot be requested.
                  </span>
                </div>
              ) : donation.status !== 'Available' ? (
                <div
                  style={{
                    padding: 14,
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--warning-soft)',
                    color: 'var(--warning)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: '0.92rem',
                  }}
                >
                  <AlertCircle size={18} />
                  <span>
                    This donation is currently marked as <strong>{donation.status}</strong> and is
                    not accepting new requests.
                  </span>
                </div>
              ) : !isAuthenticated ? (
                <div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 14 }}>
                    Please log in with a Receiver account to submit a pickup request for this food.
                  </p>
                  <Link
                    to="/login"
                    state={{ from: `/donations/${donation._id}` }}
                    className="btn btn-primary"
                  >
                    Log In to Request Food
                  </Link>
                </div>
              ) : isOwner ? (
                <div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 14 }}>
                    This is your own food donation. You cannot request your own listing, but you can
                    edit it or manage incoming requests from My Donations.
                  </p>
                  <Link to="/my-donations" className="btn btn-outline">
                    Manage in My Donations
                  </Link>
                </div>
              ) : user?.role !== 'receiver' ? (
                <div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 12 }}>
                    You are currently signed in as <strong>{user?.role}</strong>. Only Receiver
                    accounts can submit food pickup requests.
                  </p>
                  <button type="button" className="btn btn-primary" disabled>
                    Request Food (Receiver Role Required)
                  </button>
                </div>
              ) : requestSubmitted ? (
                <div
                  style={{
                    padding: 16,
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--accent-green-soft)',
                    color: 'var(--primary-green)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                    <CheckCircle2 size={20} />
                    Your food request has been submitted!
                  </div>
                  <p style={{ fontSize: '0.9rem' }}>
                    Track approval status and pickup coordination in your My Requests page.
                  </p>
                  <Link to="/my-requests" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
                    Go to My Requests
                  </Link>
                </div>
              ) : canRequest ? (
                <form onSubmit={handleRequestSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div className="grid-2" style={{ gap: 14 }}>
                    <div className="form-group">
                      <label htmlFor="requestedServings" className="form-label">
                        Servings Needed (Max {donation.servings})
                      </label>
                      <input
                        id="requestedServings"
                        type="number"
                        min="1"
                        max={donation.servings}
                        className="form-control"
                        value={requestForm.requestedServings}
                        onChange={(e) =>
                          setRequestForm((p) => ({ ...p, requestedServings: e.target.value }))
                        }
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="pickupTime" className="form-label">
                        Preferred Pickup Time
                      </label>
                      <input
                        id="pickupTime"
                        type="text"
                        className="form-control"
                        placeholder="e.g., Today, 7:30 PM"
                        value={requestForm.pickupTime}
                        onChange={(e) =>
                          setRequestForm((p) => ({ ...p, pickupTime: e.target.value }))
                        }
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="message" className="form-label">
                      Note for the Donor
                    </label>
                    <textarea
                      id="message"
                      rows={3}
                      className="form-control"
                      placeholder="Introduce yourself or your organization and how pickup will be handled..."
                      value={requestForm.message}
                      onChange={(e) =>
                        setRequestForm((p) => ({ ...p, message: e.target.value }))
                      }
                    />
                  </div>

                  <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                    <Send size={17} />
                    {submitting ? 'Submitting Request...' : 'Request Food'}
                  </button>
                </form>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FoodDetailsPage;
