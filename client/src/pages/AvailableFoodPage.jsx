import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Search, SlidersHorizontal, RotateCcw, PlusCircle } from 'lucide-react';
import { donationAPI, getApiErrorMessage } from '../services/api';
import { FOOD_CATEGORIES } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';
import FoodCard from '../components/FoodCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const AvailableFoodPage = () => {
  const { user } = useAuth();
  const [donations, setDonations] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: 'All',
    city: 'All',
    status: 'Available',
    sort: 'newest',
    page: 1,
  });
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const fetchDonations = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await donationAPI.getAll({
        search: filters.search,
        category: filters.category,
        city: filters.city,
        status: filters.status,
        sort: filters.sort,
        page: filters.page,
        limit: 9,
      });
      setDonations(data.donations || []);
      setCities(data.cities || []);
      setPagination({
        total: data.total || 0,
        totalPages: data.totalPages || 1,
      });
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Failed to load food donations.'));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
      page: 1,
    }));
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      category: 'All',
      city: 'All',
      status: 'Available',
      sort: 'newest',
      page: 1,
    });
  };

  return (
    <section className="section" style={{ paddingTop: 40, paddingBottom: 64 }}>
      <div className="container">
        <div className="page-header">
          <div>
            <span className="section-kicker">Browse &amp; Rescue</span>
            <h1 style={{ fontSize: '2rem', color: 'var(--primary-green)' }}>
              Available Food Donations
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem', marginTop: 4 }}>
              Discover verified surplus food near you. Expired items are automatically excluded from requests.
            </p>
          </div>
          {(user?.role === 'donor' || user?.role === 'admin') && (
            <Link to="/donate-food" className="btn btn-primary">
              <PlusCircle size={18} />
              Post Surplus Food
            </Link>
          )}
        </div>

        {/* Filter & Search Bar */}
        <div className="card" style={{ padding: 20, marginBottom: 28 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
              gap: 14,
              alignItems: 'end',
            }}
          >
            <div className="form-group">
              <label htmlFor="search" className="form-label">
                Search Food or Area
              </label>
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
                  id="search"
                  type="text"
                  className="form-control"
                  style={{ paddingLeft: 36 }}
                  placeholder="Rice, bakery, city..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="category" className="form-label">
                Category
              </label>
              <select
                id="category"
                className="form-control"
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
              >
                <option value="All">All Categories</option>
                {FOOD_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="city" className="form-label">
                Location (City)
              </label>
              <select
                id="city"
                className="form-control"
                value={filters.city}
                onChange={(e) => handleFilterChange('city', e.target.value)}
              >
                <option value="All">All Locations</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="status" className="form-label">
                Availability
              </label>
              <select
                id="status"
                className="form-control"
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
              >
                <option value="Available">Available Only</option>
                <option value="Reserved">Reserved</option>
                <option value="Completed">Completed</option>
                <option value="Expired">Expired</option>
                <option value="All">All Statuses</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="sort" className="form-label">
                Sort By
              </label>
              <select
                id="sort"
                className="form-control"
                value={filters.sort}
                onChange={(e) => handleFilterChange('sort', e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="expiringSoon">Expiring Soonest</option>
                <option value="servingsHigh">Most Servings</option>
                <option value="servingsLow">Least Servings</option>
              </select>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 14,
              paddingTop: 12,
              borderTop: '1px solid var(--border-color)',
              fontSize: '0.86rem',
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <SlidersHorizontal size={15} />
              Showing <strong>{donations.length}</strong> of <strong>{pagination.total}</strong> listings
            </span>
            <button type="button" onClick={resetFilters} className="btn btn-ghost btn-sm">
              <RotateCcw size={14} />
              Reset Filters
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner text="Searching available food..." />
        ) : donations.length === 0 ? (
          <EmptyState
            title="No matching food donations found"
            description="Try adjusting your search keywords, category, city, or availability filter."
            action={
              <button type="button" onClick={resetFilters} className="btn btn-outline">
                Clear All Filters
              </button>
            }
          />
        ) : (
          <>
            <div className="grid-3">
              {donations.map((donation) => (
                <FoodCard key={donation._id} donation={donation} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 12,
                  marginTop: 32,
                }}
              >
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={filters.page <= 1}
                  onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
                >
                  Previous
                </button>
                <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>
                  Page {filters.page} of {pagination.totalPages}
                </span>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={filters.page >= pagination.totalPages}
                  onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default AvailableFoodPage;
