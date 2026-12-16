import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  PackagePlus,
  Utensils,
  Clock,
  CheckCircle2,
  PlusCircle,
  ClipboardList,
  ShieldCheck,
  UserCircle,
  Activity,
  ArrowRight,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../hooks/useAuth';
import { userAPI, getApiErrorMessage } from '../services/api';
import { formatDateTime } from '../utils/formatters';

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalDonations: 0,
    activeDonations: 0,
    pendingRequests: 0,
    completedRequests: 0,
    mealsShared: 0,
  });
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await userAPI.getDashboard();
        if (data?.stats) setStats(data.stats);
        if (Array.isArray(data?.recentActivities)) setActivities(data.recentActivities);
      } catch (error) {
        toast.error(getApiErrorMessage(error, 'Failed to load dashboard data.'));
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const isDonor = user?.role === 'donor';
  const isReceiver = user?.role === 'receiver';
  const isAdmin = user?.role === 'admin';

  return (
    <DashboardLayout>
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.75rem', color: 'var(--primary-green)' }}>
            Welcome, {user?.fullName}!
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginTop: 4 }}>
            {isDonor && 'Manage your food donations, respond to incoming requests, and track impact.'}
            {isReceiver && 'Discover fresh surplus food nearby and track your pickup requests.'}
            {isAdmin && 'Overview of platform activity, donations, and community requests.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {(isDonor || isAdmin) && (
            <Link to="/donate-food" className="btn btn-primary">
              <PlusCircle size={18} />
              Donate Food
            </Link>
          )}
          {isReceiver && (
            <Link to="/available-food" className="btn btn-primary">
              <Utensils size={18} />
              Browse Food
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin" className="btn btn-outline">
              <ShieldCheck size={18} />
              Admin Console
            </Link>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading your dashboard..." />
      ) : (
        <>
          <div className="grid-4" style={{ marginBottom: 28 }}>
            <StatCard
              icon={PackagePlus}
              value={stats.totalDonations}
              label={isReceiver ? 'My Total Requests' : 'Total Donations'}
              subtext={isReceiver ? 'Requests submitted' : 'Donations created'}
            />
            <StatCard
              icon={Utensils}
              value={stats.activeDonations}
              label={isReceiver ? 'Available Food Now' : 'Active Donations'}
              subtext={isReceiver ? 'Ready for pickup' : 'Available & reserved'}
            />
            <StatCard
              icon={Clock}
              value={stats.pendingRequests}
              label={isReceiver ? 'Active Requests' : 'Pending Requests'}
              subtext={isReceiver ? 'Pending & accepted' : 'Awaiting your review'}
            />
            <StatCard
              icon={CheckCircle2}
              value={stats.completedRequests}
              label="Completed Requests"
              subtext={`${stats.mealsShared} meals shared`}
            />
          </div>

          <div className="grid-2" style={{ alignItems: 'start' }}>
            {/* Recent Activities */}
            <div className="card" style={{ padding: 24 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 18,
                }}
              >
                <h2 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Activity size={20} color="var(--secondary-green)" />
                  Recent Activities
                </h2>
                <span className="badge badge-info">{activities.length} logs</span>
              </div>

              {activities.length === 0 ? (
                <EmptyState
                  icon={Activity}
                  title="No recent activity yet"
                  description="Your donations, food requests, and status updates will appear here."
                />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {activities.map((item) => (
                    <div
                      key={item._id}
                      style={{
                        padding: 12,
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--bg-page)',
                        border: '1px solid var(--border-color)',
                      }}
                    >
                      <div style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-main)' }}>
                        {item.message}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>
                        {formatDateTime(item.createdAt)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: '1.15rem', marginBottom: 18 }}>Quick Actions</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {(isDonor || isAdmin) && (
                  <>
                    <Link
                      to="/donate-food"
                      className="card card-hover"
                      style={{
                        padding: 16,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div className="stat-icon-box">
                          <PlusCircle size={20} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>Add New Food Donation</div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            Post surplus food with pickup &amp; expiry details
                          </div>
                        </div>
                      </div>
                      <ArrowRight size={18} color="var(--primary-green)" />
                    </Link>

                    <Link
                      to="/my-donations"
                      className="card card-hover"
                      style={{
                        padding: 16,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div className="stat-icon-box">
                          <ClipboardList size={20} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600 }}>Manage Donations &amp; Requests</div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                            Edit listings and accept or complete receiver requests
                          </div>
                        </div>
                      </div>
                      <ArrowRight size={18} color="var(--primary-green)" />
                    </Link>
                  </>
                )}

                <Link
                  to="/available-food"
                  className="card card-hover"
                  style={{
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="stat-icon-box">
                      <Utensils size={20} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600 }}>Explore Available Food</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        Filter surplus meals by category, city, and freshness
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={18} color="var(--primary-green)" />
                </Link>

                {(isReceiver || isAdmin) && (
                  <Link
                    to="/my-requests"
                    className="card card-hover"
                    style={{
                      padding: 16,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="stat-icon-box">
                        <ClipboardList size={20} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>Track My Food Requests</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          View pending, accepted, and completed pickups
                        </div>
                      </div>
                    </div>
                    <ArrowRight size={18} color="var(--primary-green)" />
                  </Link>
                )}

                <Link
                  to="/profile"
                  className="card card-hover"
                  style={{
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="stat-icon-box">
                      <UserCircle size={20} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600 }}>Update Profile &amp; Contact</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        Keep your location and phone up to date
                      </div>
                    </div>
                  </div>
                  <ArrowRight size={18} color="var(--primary-green)" />
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  );
};

export default DashboardPage;
