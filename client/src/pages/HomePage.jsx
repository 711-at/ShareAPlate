import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  HeartHandshake,
  Utensils,
  Users,
  CheckCircle2,
  PackagePlus,
  Search,
  Truck,
  ShieldCheck,
  Leaf,
  Clock,
  Quote,
} from 'lucide-react';
import heroSharingImg from '../assets/hero-sharing.svg';
import { publicAPI } from '../services/api';
import FoodCard from '../components/FoodCard';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const HomePage = () => {
  const [stats, setStats] = useState({
    totalDonations: 0,
    mealsShared: 0,
    registeredUsers: 0,
    successfulRequests: 0,
    hasSampleData: false,
  });
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace('#', '');
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 80);
      }
    }
  }, [location.hash]);

  useEffect(() => {
    const fetchLandingData = async () => {
      try {
        const { data } = await publicAPI.getStats();
        if (data?.stats) setStats(data.stats);
        if (Array.isArray(data?.featuredDonations)) setFeatured(data.featuredDonations);
      } catch {
        // Keep clean fallback zeroes if backend is offline during static preview
      } finally {
        setLoading(false);
      }
    };
    fetchLandingData();
  }, []);

  const howItWorks = [
    {
      step: '01',
      icon: PackagePlus,
      title: 'List Surplus Food',
      description:
        'Restaurants, caterers, and individuals post fresh surplus food with quantity, preparation time, expiry, and pickup details in under a minute.',
    },
    {
      step: '02',
      icon: Search,
      title: 'Discover & Request',
      description:
        'Verified NGOs, shelters, and community receivers browse available food nearby, check safety details, and submit a pickup request.',
    },
    {
      step: '03',
      icon: Truck,
      title: 'Pick Up & Share',
      description:
        'Donors approve requests, coordinate safe handoff, and mark the donation complete—turning potential waste into nourishing meals.',
    },
  ];

  const whyChoose = [
    {
      icon: ShieldCheck,
      title: 'Food Safety First',
      description:
        'Strict preparation and best-before timestamps ensure expired food is automatically filtered out and never available for requests.',
    },
    {
      icon: Clock,
      title: 'Real-Time Availability',
      description:
        'Donation status updates automatically from Available to Reserved and Completed, eliminating duplicate pickups and confusion.',
    },
    {
      icon: HeartHandshake,
      title: 'Direct Community Impact',
      description:
        'Connects local donors directly with nearby NGOs, volunteers, and families with zero middlemen or platform fees.',
    },
    {
      icon: Leaf,
      title: 'Measurable Sustainability',
      description:
        'Track meals saved, active community requests, and food waste prevented right from your personalized dashboard.',
    },
  ];

  const testimonials = [
    {
      quote:
        'ShareAPlate helped our restaurant redirect over 400 untouched evening meals to nearby shelters instead of throwing them away.',
      author: 'Priya Nair',
      role: 'Operations Manager, SpiceGarden Kitchen',
    },
    {
      quote:
        'Our volunteer team uses ShareAPlate every evening to locate fresh bakery and cooked meal donations within 5 km of our shelter.',
      author: 'Rahul Deshmukh',
      role: 'Coordinator, HopeHands Welfare Trust',
    },
    {
      quote:
        'Clear expiry times and instant approval tracking make food coordination safe, reliable, and stress-free for everyone involved.',
      author: 'Ananya Verma',
      role: 'Community Volunteer, Bengaluru',
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <div className="hero-pill">
              <Leaf size={16} />
              <span>Share Food. Spread Happiness. Reduce Waste.</span>
            </div>
            <h1 className="hero-title">Good Food Deserves a Second Chance.</h1>
            <p className="hero-desc">
              ShareAPlate bridges the gap between surplus food and empty plates. Whether you run a
              restaurant, host an event, or cook extra at home, share safe, nutritious food with
              people and NGOs in your neighborhood.
            </p>
            <div className="hero-cta">
              <Link to="/available-food" className="btn btn-primary btn-lg">
                Explore Food
                <ArrowRight size={18} />
              </Link>
              <Link to="/donate-food" className="btn btn-outline btn-lg">
                Donate Food
              </Link>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={16} color="var(--secondary-green)" /> Verified Expiry Checks
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={16} color="var(--secondary-green)" /> Role-Based Dashboards
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <CheckCircle2 size={16} color="var(--secondary-green)" /> Free Community Access
              </span>
            </div>
          </div>

          <div className="hero-image-wrap">
            <img src={heroSharingImg} alt="Community members sharing fresh nutritious meals" />
            <div className="hero-floating-card">
              <div>
                <div style={{ fontWeight: 700, color: 'var(--primary-green)', fontSize: '0.95rem' }}>
                  Zero Waste Community Network
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Live surplus listings updated in real time
                </div>
              </div>
              <Link to="/available-food" className="btn btn-secondary btn-sm">
                Browse Now
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="section section-muted" style={{ paddingTop: 48, paddingBottom: 48 }}>
        <div className="container">
          <div className="grid-4">
            <StatCard
              icon={PackagePlus}
              value={stats.totalDonations}
              label="Total Food Donations"
              subtext={stats.hasSampleData ? 'Includes seeded demo records' : 'Live database records'}
            />
            <StatCard
              icon={Utensils}
              value={stats.mealsShared}
              label="Meals Shared"
              subtext="Servings rescued from waste"
            />
            <StatCard
              icon={Users}
              value={stats.registeredUsers}
              label="Registered Members"
              subtext="Donors, NGOs & receivers"
            />
            <StatCard
              icon={CheckCircle2}
              value={stats.successfulRequests}
              label="Successful Requests"
              subtext="Completed food pickups"
            />
          </div>
        </div>
      </section>

      {/* About / Why Choose ShareAPlate */}
      <section className="section" id="about">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Why Choose ShareAPlate</span>
            <h2 className="section-title">Built for Safe, Transparent Food Rescue</h2>
            <p className="section-subtitle">
              Every year, tonnes of edible food are discarded while millions go hungry. ShareAPlate
              provides a structured, trustworthy workflow to rescue surplus food quickly and safely.
            </p>
          </div>

          <div className="grid-4">
            {whyChoose.map(({ icon: Icon, title, description }) => (
              <div key={title} className="card card-hover" style={{ padding: 24 }}>
                <div className="stat-icon-box" style={{ marginBottom: 16 }}>
                  <Icon size={22} />
                </div>
                <h3 style={{ fontSize: '1.08rem', marginBottom: 8 }}>{title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section section-muted" id="how-it-works">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Simple Process</span>
            <h2 className="section-title">How ShareAPlate Works</h2>
            <p className="section-subtitle">
              Three straightforward steps connect surplus food donors with people and organizations
              who need it most.
            </p>
          </div>

          <div className="grid-3">
            {howItWorks.map(({ step, icon: Icon, title, description }) => (
              <div key={step} className="card" style={{ padding: 28, position: 'relative' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 18,
                  }}
                >
                  <div className="stat-icon-box">
                    <Icon size={22} />
                  </div>
                  <span
                    style={{
                      fontFamily: 'Poppins, sans-serif',
                      fontWeight: 700,
                      fontSize: '1.45rem',
                      color: 'var(--accent-green)',
                    }}
                  >
                    {step}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.15rem', marginBottom: 10 }}>{title}</h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Food Donations */}
      <section className="section">
        <div className="container">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 16,
              marginBottom: 34,
            }}
          >
            <div>
              <span className="section-kicker">Fresh Listings</span>
              <h2 className="section-title" style={{ marginBottom: 4 }}>
                Featured Food Donations
              </h2>
              <p className="section-subtitle">
                Browse active, non-expired food donations currently ready for pickup.
              </p>
            </div>
            <Link to="/available-food" className="btn btn-outline">
              View All Food
              <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner text="Fetching featured food donations..." />
          ) : featured.length === 0 ? (
            <EmptyState
              title="No active donations right now"
              description="Be the first to share surplus food with your community today."
              action={
                <Link to="/donate-food" className="btn btn-primary">
                  Donate Food Now
                </Link>
              }
            />
          ) : (
            <div className="grid-3">
              {featured.slice(0, 6).map((donation) => (
                <FoodCard key={donation._id} donation={donation} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Impact Section */}
      <section
        className="section"
        style={{
          backgroundColor: 'var(--primary-green)',
          color: '#ffffff',
        }}
      >
        <div className="container grid-2" style={{ alignItems: 'center' }}>
          <div>
            <span
              className="section-kicker"
              style={{ color: 'var(--accent-green)' }}
            >
              Our Collective Impact
            </span>
            <h2
              className="section-title"
              style={{ color: '#ffffff', marginBottom: 16 }}
            >
              Turning Surplus into Community Strength
            </h2>
            <p style={{ color: '#d7ebe0', marginBottom: 24, fontSize: '1rem' }}>
              Every meal rescued reduces landfill methane emissions, saves water and agricultural
              energy, and directly supports local families, students, and community shelters.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
              <Link to="/register" className="btn btn-secondary btn-lg">
                Join ShareAPlate Today
              </Link>
              <Link
                to="/available-food"
                className="btn btn-outline btn-lg"
                style={{ borderColor: '#95d5b2', color: '#ffffff' }}
              >
                Explore Donations
              </Link>
            </div>
          </div>

          <div className="grid-2" style={{ gap: 16 }}>
            {[
              { metric: '100%', text: 'Free for receivers & NGOs' },
              { metric: 'Auto', text: 'Expiry safety filtering' },
              { metric: '3 Roles', text: 'Donor, Receiver & Admin' },
              { metric: 'Real-Time', text: 'Request status tracking' },
            ].map((item) => (
              <div
                key={item.text}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.09)',
                  border: '1px solid rgba(149, 213, 178, 0.25)',
                  borderRadius: 'var(--radius-md)',
                  padding: 22,
                }}
              >
                <div
                  style={{
                    fontFamily: 'Poppins, sans-serif',
                    fontSize: '1.55rem',
                    fontWeight: 700,
                    color: 'var(--accent-green)',
                    marginBottom: 4,
                  }}
                >
                  {item.metric}
                </div>
                <div style={{ fontSize: '0.9rem', color: '#e6f2eb' }}>{item.text}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section section-muted">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Community Voices</span>
            <h2 className="section-title">Stories from Donors &amp; Receivers</h2>
            <p className="section-subtitle">
              How restaurants, NGOs, and volunteers use ShareAPlate to reduce daily food waste.
            </p>
          </div>

          <div className="grid-3">
            {testimonials.map((t) => (
              <div key={t.author} className="card" style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <Quote size={26} color="var(--secondary-green)" />
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', flex: 1 }}>
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 12 }}>
                  <div style={{ fontWeight: 700, color: 'var(--primary-green)' }}>{t.author}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
