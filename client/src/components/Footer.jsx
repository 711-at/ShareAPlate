import { Link } from 'react-router-dom';
import {
  UtensilsCrossed,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
} from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer" id="contact">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <span
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: 'var(--secondary-green)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                }}
              >
                <UtensilsCrossed size={19} />
              </span>
              <span style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: '1.25rem', color: '#fff' }}>
                ShareAPlate
              </span>
            </div>
            <p style={{ color: '#cbe3d4', fontSize: '0.92rem', maxWidth: 320, marginBottom: 16 }}>
              Share Food. Spread Happiness. Reduce Waste. Connecting surplus food from restaurants,
              events, and households with communities in need.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              {[
                { label: 'Facebook', icon: Facebook, href: 'https://facebook.com' },
                { label: 'Twitter', icon: Twitter, href: 'https://twitter.com' },
                { label: 'Instagram', icon: Instagram, href: 'https://instagram.com' },
                { label: 'LinkedIn', icon: Linkedin, href: 'https://linkedin.com' },
              ].map(({ label, icon: Icon, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                  }}
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4>Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/available-food">Available Food</Link></li>
              <li><Link to="/donate-food">Donate Food</Link></li>
              <li><Link to="/register">Join as Donor / NGO</Link></li>
            </ul>
          </div>

          <div>
            <h4>Platform</h4>
            <ul className="footer-links">
              <li><a href="/#about">About Mission</a></li>
              <li><a href="/#how-it-works">How It Works</a></li>
              <li><Link to="/dashboard">User Dashboard</Link></li>
              <li><Link to="/login">Member Login</Link></li>
            </ul>
          </div>

          <div>
            <h4>Contact Us</h4>
            <ul className="footer-links">
              <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Mail size={15} />
                <span>support@shareaplate.org</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Phone size={15} />
                <span>+91 98765 01234</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={15} />
                <span>Community Tech Hub, Bengaluru, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; {new Date().getFullYear()} ShareAPlate. All rights reserved.</span>
          <span>Built with MERN Stack &bull; Food Safety &amp; Community First</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
