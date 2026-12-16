import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { ClipboardList, MapPin, Phone, XCircle, Eye, Utensils } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import { requestAPI, getApiErrorMessage } from '../services/api';
import { formatDateTime, getStatusBadgeClass } from '../utils/formatters';

const STATUS_TABS = ['All', 'Pending', 'Accepted', 'Completed', 'Rejected', 'Cancelled'];

const MyRequestsPage = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await requestAPI.getMine();
      setRequests(data.requests || []);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to load your food requests.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const { data } = await requestAPI.cancel(cancelTarget._id);
      toast.success(data.message || 'Request cancelled.');
      setCancelTarget(null);
      loadRequests();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not cancel request.'));
    } finally {
      setCancelling(false);
    }
  };

  const filteredRequests =
    statusFilter === 'All'
      ? requests
      : requests.filter((r) => r.status === statusFilter);

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.7rem', color: 'var(--primary-green)' }}>My Food Requests</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginTop: 4 }}>
            Track request approvals, pickup details, and completed food deliveries.
          </p>
        </div>

        <Link to="/available-food" className="btn btn-primary">
          <Utensils size={17} />
          Explore More Food
        </Link>
      </div>

      {/* Status Filter Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}>
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            className={`btn btn-sm ${statusFilter === tab ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setStatusFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner text="Loading your requests..." />
      ) : filteredRequests.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={
            statusFilter === 'All'
              ? 'You have not requested any food yet'
              : `No ${statusFilter.toLowerCase()} requests`
          }
          description="Browse available food listings nearby and submit a request when you find a match."
          action={
            <Link to="/available-food" className="btn btn-primary">
              Browse Available Food
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filteredRequests.map((req) => {
            const donation = req.donation;
            const canCancel = ['Pending', 'Accepted'].includes(req.status);

            return (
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
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <span className={getStatusBadgeClass(req.status)}>{req.status}</span>
                      {donation?.category && (
                        <span className="badge badge-category">{donation.category}</span>
                      )}
                      {req.isSampleData && <span className="badge badge-sample">Sample</span>}
                    </div>

                    <h3 style={{ fontSize: '1.15rem', color: 'var(--primary-green)', marginBottom: 6 }}>
                      {donation ? donation.foodName : 'Donation Removed'}
                    </h3>

                    <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', display: 'grid', gap: 5 }}>
                      <div>
                        <strong>Requested Servings:</strong> {req.requestedServings} &bull;{' '}
                        <strong>Preferred Pickup:</strong> {req.pickupTime || 'Flexible'}
                      </div>
                      {donation && (
                        <>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <MapPin size={14} color="var(--secondary-green)" />
                            <span>
                              {donation.pickupAddress}, {donation.city}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Phone size={14} color="var(--secondary-green)" />
                            <span>
                              Donor: {req.donor?.organizationName || req.donor?.fullName} ({donation.contactInfo})
                            </span>
                          </div>
                        </>
                      )}
                      {req.message && (
                        <div>
                          <strong>Your Note:</strong> {req.message}
                        </div>
                      )}
                      {req.donorNote && (
                        <div style={{ color: 'var(--primary-green)' }}>
                          <strong>Donor Note:</strong> {req.donorNote}
                        </div>
                      )}
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        Submitted on {formatDateTime(req.createdAt)}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    {donation && (
                      <Link to={`/donations/${donation._id}`} className="btn btn-outline btn-sm">
                        <Eye size={15} />
                        View Food
                      </Link>
                    )}
                    {canCancel && (
                      <button
                        type="button"
                        className="btn btn-danger-outline btn-sm"
                        onClick={() => setCancelTarget(req)}
                      >
                        <XCircle size={15} />
                        Cancel Request
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        title="Cancel Food Request"
        message={`Are you sure you want to cancel your request for "${
          cancelTarget?.donation?.foodName || 'this donation'
        }"?`}
        confirmText="Yes, Cancel Request"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </DashboardLayout>
  );
};

export default MyRequestsPage;
