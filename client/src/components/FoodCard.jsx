import { Link } from 'react-router-dom';
import { MapPin, Clock, Users, User, ArrowRight, Package } from 'lucide-react';
import fallbackFoodImg from '../assets/fallback-food.svg';
import {
  formatDateOnly,
  getStatusBadgeClass,
  getTimeRemaining,
  resolveImageUrl,
} from '../utils/formatters';

const FoodCard = ({ donation }) => {
  const donorName =
    donation.donor?.organizationName || donation.donor?.fullName || 'Community Donor';
  const imgSrc = resolveImageUrl(donation.image, fallbackFoodImg);
  const timeLeft = getTimeRemaining(donation.expiryDate);

  return (
    <article className="card card-hover food-card">
      <div className="food-card-img-wrap">
        <img
          src={imgSrc}
          alt={donation.foodName}
          onError={(e) => {
            e.currentTarget.src = fallbackFoodImg;
          }}
        />
        <div className="food-card-badges">
          <span className="badge badge-category">{donation.category}</span>
          <span className={getStatusBadgeClass(donation.status)}>{donation.status}</span>
        </div>
      </div>

      <div className="food-card-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <h3 className="food-card-title">{donation.foodName}</h3>
          {donation.isSampleData && (
            <span className="badge badge-sample" title="Sample demonstration record">
              Sample
            </span>
          )}
        </div>

        <div className="food-card-meta">
          <div className="food-card-meta-item">
            <Package size={15} color="var(--secondary-green)" />
            <span>
              <strong>{donation.quantity}</strong> &bull; Serves {donation.servings}{' '}
              <Users size={13} style={{ display: 'inline', verticalAlign: 'middle' }} />
            </span>
          </div>
          <div className="food-card-meta-item">
            <MapPin size={15} color="var(--secondary-green)" />
            <span>{donation.city}</span>
          </div>
          <div className="food-card-meta-item">
            <Clock size={15} color="var(--secondary-green)" />
            <span>
              Posted {formatDateOnly(donation.createdAt)} &bull;{' '}
              <strong style={{ color: timeLeft === 'Expired' ? 'var(--danger)' : 'var(--primary-green)' }}>
                {timeLeft}
              </strong>
            </span>
          </div>
          <div className="food-card-meta-item">
            <User size={15} color="var(--secondary-green)" />
            <span>By {donorName}</span>
          </div>
        </div>

        <div className="food-card-footer">
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Best before {formatDateOnly(donation.expiryDate)}
          </span>
          <Link to={`/donations/${donation._id}`} className="btn btn-primary btn-sm">
            View Details
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default FoodCard;
