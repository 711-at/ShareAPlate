import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  Users,
  PackagePlus,
  ClipboardList,
  CheckCircle2,
  Clock,
  Utensils,
  Trash2,
  UserCheck,
  UserX,
  Eye,
  Activity,
  Search,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import { adminAPI, getApiErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { formatDateTime, getStatusBadgeClass } from '../utils/formatters';

const AdminDashboardPage = () => {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [users, setUsers] = useState([]);
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [donationSearch, setDonationSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [confirmState, setConfirmState] = useState({
    open: false,
    type: null,
    target: null,
    loading: false,
  });

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, donationsRes, requestsRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getUsers({ search: userSearch }),
        adminAPI.getDonations({ search: donationSearch }),
        adminAPI.getRequests(),
      ]);
      setStats(statsRes.data.stats);
      setActivities(statsRes.data.recentActivities || []);
      setUsers(usersRes.data.users || []);
      setDonations(donationsRes.data.donations || []);
      setRequests(requestsRes.data.requests || []);
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to load admin console data.'));
    } finally {
      setLoading(false);
    }
  }, [userSearch, donationSearch]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const handleToggleUserActive = async (targetUser) => {
    try {
      const { data } = await adminAPI.updateUser(targetUser._id, {
        isActive: !targetUser.isActive,
      });
      toast.success(data.message || 'User status updated.');
      loadAdminData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to update user status.'));
    }
  };

  const handleRequestStatusUpdate = async (requestId, status) => {
    try {
      const { data } = await adminAPI.updateRequestStatus(requestId, { status });
      toast.success(data.message || `Request marked as ${status}.`);
      loadAdminData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Could not update request status.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmState.target) return;
    setConfirmState((prev) => ({ ...prev, loading: true }));
    try {
      if (confirmState.type === 'user') {
        await adminAPI.deleteUser(confirmState.target._id);
        toast.success('User deleted successfully.');
      } else if (confirmState.type === 'donation') {
        await adminAPI.deleteDonation(confirmState.target._id);
        toast.success('Donation deleted successfully.');
      }
      setConfirmState({ open: false, type: null, target: null, loading: false });
      loadAdminData();
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Delete operation failed.'));
      setConfirmState((prev) => ({ ...prev, loading: false }));
    }
  };

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <span className="section-kicker">Administration</span>
          <h1 style={{ fontSize: '1.75rem', color: 'var(--primary-green)' }}>Admin Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginTop: 4 }}>
            Monitor platform metrics, manage registered users, moderate donations, and oversee requests.
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 24 }}>
        {[
          { id: 'overview', label: 'Overview & Activity' },
          { id: 'users', label: `Users (${users.length})` },
          { id: 'donations', label: `Donations (${donations.length})` },
          { id: 'requests', label: `Requests (${requests.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`btn btn-sm ${activeTab === tab.id ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && !stats ? (
        <LoadingSpinner text="Loading admin platform statistics..." />
      ) : (
        <>
          {activeTab === 'overview' && stats && (
            <>
              <div className="grid-3" style={{ marginBottom: 24 }}>
                <StatCard
                  icon={Users}
                  value={stats.totalUsers}
                  label="Total Registered Users"
                  subtext={`${stats.totalDonors} Donors • ${stats.totalReceivers} Receivers`}
                />
                <StatCard
                  icon={PackagePlus}
                  value={stats.totalDonations}
                  label="Total Donations"
                  subtext={`${stats.availableDonations} Available • ${stats.expiredDonations} Expired`}
                />
                <StatCard
                  icon={ClipboardList}
                  value={stats.totalRequests}
                  label="Total Food Requests"
                  subtext={`${stats.acceptedRequests} Accepted`}
                />
                <StatCard
                  icon={CheckCircle2}
                  value={stats.completedDonations}
                  label="Successful Donations"
                  subtext="Fulfilled pickups"
                />
                <StatCard
                  icon={Clock}
                  value={stats.pendingRequests}
                  label="Pending Requests"
                  subtext="Awaiting donor action"
                />
                <StatCard
                  icon={Utensils}
                  value={stats.mealsShared}
                  label="Meals Shared"
                  subtext="Servings successfully distributed"
                />
              </div>

              <div className="card" style={{ padding: 24 }}>
                <h2 style={{ fontSize: '1.15rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Activity size={20} color="var(--secondary-green)" />
                  Recent Platform Activity
                </h2>

                {activities.length === 0 ? (
                  <EmptyState
                    icon={Activity}
                    title="No platform activity logged yet"
                    description="User registrations, donations, and food requests will appear here."
                  />
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {activities.map((item) => (
                      <div
                        key={item._id}
                        style={{
                          padding: 12,
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: 'var(--bg-page)',
                          border: '1px solid var(--border-color)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: 8,
                        }}
                      >
                        <div>
                          <span style={{ fontWeight: 600, color: 'var(--primary-green)' }}>
                            {item.user?.fullName || 'User'}
                          </span>{' '}
                          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                            &mdash; {item.message}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {formatDateTime(item.createdAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'users' && (
            <div>
              <div className="card" style={{ padding: 16, marginBottom: 18, maxWidth: 380 }}>
                <div style={{ position: 'relative' }}>
                  <Search
                    size={16}
                    style={{
                      position: 'absolute',
                      left: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)',
                    }}
                  />
                  <input
                    type="text"
                    className="form-control"
                    style={{ paddingLeft: 36 }}
                    placeholder="Search users by name, email, city..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                  />
                </div>
              </div>

              {users.length === 0 ? (
                <EmptyState title="No users found" description="Try clearing the search query." />
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email &amp; Phone</th>
                        <th>Role</th>
                        <th>Location</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => {
                        const isSelf = u._id === currentUser?._id;
                        return (
                          <tr key={u._id}>
                            <td>
                              <div style={{ fontWeight: 600 }}>{u.fullName}</div>
                              {u.organizationName && (
                                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                                  {u.organizationName}
                                </div>
                              )}
                            </td>
                            <td>
                              <div>{u.email}</div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u.phone}</div>
                            </td>
                            <td>
                              <span className="badge badge-info" style={{ textTransform: 'capitalize' }}>
                                {u.role}
                              </span>
                            </td>
                            <td>{u.location}</td>
                            <td>
                              <span className={`badge ${u.isActive ? 'badge-available' : 'badge-expired'}`}>
                                {u.isActive ? 'Active' : 'Suspended'}
                              </span>
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: 8 }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  disabled={isSelf}
                                  title={isSelf ? 'Cannot suspend your own admin account' : ''}
                                  onClick={() => handleToggleUserActive(u)}
                                >
                                  {u.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                                  {u.isActive ? 'Suspend' : 'Activate'}
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger-outline btn-sm"
                                  disabled={isSelf}
                                  onClick={() =>
                                    setConfirmState({
                                      open: true,
                                      type: 'user',
                                      target: u,
                                      loading: false,
                                    })
                                  }
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'donations' && (
            <div>
              <div className="card" style={{ padding: 16, marginBottom: 18, maxWidth: 380 }}>
                <div style={{ position: 'relative' }}>
                  <Search
                    size={16}
                    style={{
                      position: 'absolute',
                      left: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)',
                    }}
                  />
                  <input
                    type="text"
                    className="form-control"
                    style={{ paddingLeft: 36 }}
                    placeholder="Search donations by food, city, category..."
                    value={donationSearch}
                    onChange={(e) => setDonationSearch(e.target.value)}
                  />
                </div>
              </div>

              {donations.length === 0 ? (
                <EmptyState title="No donations found" description="No donations match your filter." />
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Food Item</th>
                        <th>Donor</th>
                        <th>Quantity</th>
                        <th>City</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {donations.map((d) => (
                        <tr key={d._id}>
                          <td>
                            <div style={{ fontWeight: 600 }}>{d.foodName}</div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{d.category}</div>
                          </td>
                          <td>{d.donor?.fullName || 'Unknown'}</td>
                          <td>
                            {d.quantity} ({d.servings} servings)
                          </td>
                          <td>{d.city}</td>
                          <td>
                            <span className={getStatusBadgeClass(d.status)}>{d.status}</span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <Link to={`/donations/${d._id}`} className="btn btn-outline btn-sm">
                                <Eye size={14} />
                                View
                              </Link>
                              <button
                                type="button"
                                className="btn btn-danger-outline btn-sm"
                                onClick={() =>
                                  setConfirmState({
                                    open: true,
                                    type: 'donation',
                                    target: d,
                                    loading: false,
                                  })
                                }
                              >
                                <Trash2 size={14} />
                                Remove
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'requests' && (
            requests.length === 0 ? (
              <EmptyState title="No food requests yet" description="Requests submitted by receivers will appear here." />
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Food Donation</th>
                      <th>Receiver</th>
                      <th>Donor</th>
                      <th>Servings</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map((r) => (
                      <tr key={r._id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{r.donation?.foodName || 'Removed'}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {formatDateTime(r.createdAt)}
                          </div>
                        </td>
                        <td>
                          <div>{r.receiver?.fullName}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {r.receiver?.location}
                          </div>
                        </td>
                        <td>{r.donor?.fullName}</td>
                        <td>{r.requestedServings}</td>
                        <td>
                          <span className={getStatusBadgeClass(r.status)}>{r.status}</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {r.status === 'Pending' && (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={() => handleRequestStatusUpdate(r._id, 'Accepted')}
                                >
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger-outline btn-sm"
                                  onClick={() => handleRequestStatusUpdate(r._id, 'Rejected')}
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {r.status === 'Accepted' && (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleRequestStatusUpdate(r._id, 'Completed')}
                              >
                                Complete
                              </button>
                            )}
                            {['Completed', 'Rejected', 'Cancelled'].includes(r.status) && (
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                Closed
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={confirmState.open}
        title={confirmState.type === 'user' ? 'Delete User Account' : 'Delete Donation'}
        message={
          confirmState.type === 'user'
            ? `Permanently delete "${confirmState.target?.fullName}" and all of their donations and requests?`
            : `Permanently delete "${confirmState.target?.foodName}" from the platform?`
        }
        confirmText="Yes, Delete"
        loading={confirmState.loading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmState({ open: false, type: null, target: null, loading: false })}
      />
    </DashboardLayout>
  );
};

export default AdminDashboardPage;
