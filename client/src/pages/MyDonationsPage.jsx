import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  PlusCircle,
  Edit3,
  Trash2,
  Eye,
  Inbox,
  CheckCircle2,
  XCircle,
  PackageCheck,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import { donationAPI, requestAPI, getApiErrorMessage } from '../services/api';
import {
  formatDateTime,
  getStatusBadgeClass,
  getTimeRemaining,
  resolveImageUrl,
} from '../utils/formatters';
import fallbackFoodImg from '../assets/fallback-food.svg';

const MyDonationsPage = () => {
  const [donations, setDonations] = useState([]);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('donations');
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [updatingReqId, setUpdatingReqId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [donRes, reqRes] = await Promise.all([
        donationAPI.getMine(),
        requestAPI.getIncoming(),
      ]);
      setDonations(donRes.data.donations || []);
      setIncomingRequests(reqRes.data.requests || []);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to load your donations.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDeleteDonation = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { data } = await donationAPI.remove(deleteTarget._id);
      toast.success(data.message || 'Donation deleted.');
      setDeleteTarget(null);
      loadData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not delete donation.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleRequestAction = async (requestId, status) => {
    setUpdatingReqId(requestId);
    try {
      const { data } = await requestAPI.updateStatus(requestId, { status });
      toast.success(data.message || `Request marked as ${status}.`);
      loadData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update request status.'));
    } finally {
      setUpdatingReqId(null);
    }
  };

  const pendingIncomingCount = incomingRequests.filter((r) => r.status === 'Pending').length;

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.7rem', color: 'var(--primary-green)' }}>My Food Donations</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginTop: 4 }}>
            Manage your posted surplus food and respond to incoming receiver requests.
          </p>
        </div>

        <Link to="/donate-food" className="btn btn-primary">
          <PlusCircle size={18} />
          Add New Donation
        </Link>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 22, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'donations' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('donations')}
        >
          <PackageCheck size={15} />
          My Donations ({donations.length})
        </button>
        <button
          type="button"
          className={`btn btn-sm ${activeTab === 'requests' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setActiveTab('requests')}
        >
          <Inbox size={15} />
          Received Requests ({incomingRequests.length})
          {pendingIncomingCount > 0 && (
            <span
              style={{
                backgroundColor: '#fff',
                color: 'var(--primary-green)',
                borderRadius: 999,
                padding: '1px 7px',
                fontSize: '0.75rem',
                fontWeight: 700,
              }}
            >
              {pendingIncomingCount} pending
            </span>
          )}
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading your donations and requests..." />
      ) : activeTab === 'donations' ? (
        donations.length === 0 ? (
          <EmptyState
            icon={PackageCheck}
            title="You haven't posted any food donations yet"
            description="Share extra fresh food from your home, restaurant, or event to help someone nearby."
            action={
              <Link to="/donate-food" className="btn btn-primary">
                Create First Donation
              </Link>
            }
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {donations.map((d) => (
              <div key={d._id} className="card" style={{ padding: 18 }}>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 18,
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', gap: 16, alignItems: 'center', flex: 1, minWidth: 260 }}>
                    <img
                      src={resolveImageUrl(d.image, fallbackFoodImg)}
                      alt={d.foodName}
                      style={{
                        width: 96,
                        height: 78,
                        objectFit: 'cover',
                        borderRadius: 'var(--radius-sm)',
                        flexShrink: 0,
                      }}
                      onError={(e) => {
                        e.currentTarget.src = fallbackFoodImg;
                      }}
                    />
                    <div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
                        <span className={getStatusBadgeClass(d.status)}>{d.status}</span>
                        <span className="badge badge-category">{d.category}</span>
                        {d.requestCounts?.pendingRequests > 0 && (
                          <span className="badge badge-pending">
                            {d.requestCounts.pendingRequests} pending request(s)
                          </span>
                        )}
                      </div>
                      <h3 style={{ fontSize: '1.1rem', color: 'var(--primary-green)' }}>
                        {d.foodName}
                      </h3>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                        {d.quantity} ({d.servings} servings) &bull; {d.city} &bull;{' '}
                        <strong>{getTimeRemaining(d.expiryDate)}</strong>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <Link to={`/donations/${d._id}`} className="btn btn-outline btn-sm">
                      <Eye size={15} />
                      View
                    </Link>
                    <Link to={`/donate-food?edit=${d._id}`} className="btn btn-outline btn-sm">
                      <Edit3 size={15} />
                      Edit
                    </Link>
                    <button
                      type="button"
                      className="btn btn-danger-outline btn-sm"
                      onClick={() => setDeleteTarget(d)}
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : incomingRequests.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="No incoming food requests yet"
          description="When receivers or NGOs request your posted food donations, they will appear here for approval."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {incomingRequests.map((req) => (
            <div key={req._id} className="card" style={{ padding: 20 }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 14,
                }}
              >
                <div style={{ flex: 1, minWidth: 260 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <span className={getStatusBadgeClass(req.status)}>{req.status}</span>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {formatDateTime(req.createdAt)}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.1rem', color: 'var(--primary-green)', marginBottom: 6 }}>
                    {req.donation?.foodName || 'Food Donation'}
                  </h3>

                  <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', display: 'grid', gap: 4 }}>
                    <div>
                      <strong>Requested By:</strong>{' '}
                      {req.receiver?.organizationName || req.receiver?.fullName} ({req.receiver?.phone})
                    </div>
                    <div>
                      <strong>Location:</strong> {req.receiver?.location} &bull;{' '}
                      <strong>Servings Requested:</strong> {req.requestedServings}
                    </div>
                    {req.pickupTime && (
                      <div>
                        <strong>Preferred Pickup Time:</strong> {req.pickupTime}
                      </div>
                    )}
                    {req.message && (
                      <div>
                        <strong>Receiver Message:</strong> {req.message}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {req.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={updatingReqId === req._id}
                        onClick={() => handleRequestAction(req._id, 'Accepted')}
                      >
                        <CheckCircle2 size={15} />
                        Accept
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        disabled={updatingReqId === req._id}
                        onClick={() => handleRequestAction(req._id, 'Rejected')}
                      >
                        <XCircle size={15} />
                        Reject
                      </button>
                    </>
                  )}
                  {req.status === 'Accepted' && (
                    <>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        disabled={updatingReqId === req._id}
                        onClick={() => handleRequestAction(req._id, 'Completed')}
                      >
                        <CheckCircle2 size={15} />
                        Mark Completed
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        disabled={updatingReqId === req._id}
                        onClick={() => handleRequestAction(req._id, 'Rejected')}
                      >
                        <XCircle size={15} />
                        Cancel / Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Food Donation"
        message={`Are you sure you want to delete "${deleteTarget?.foodName}"? Any linked food requests will also be removed.`}
        confirmText="Delete Donation"
        loading={deleting}
        onConfirm={handleDeleteDonation}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
};

export default MyDonationsPage;
