import React from 'react';
import { Heart, Share2, Activity, Fuel, MapPin } from 'lucide-react';
import { getImageUrl } from '../api';
import './SaleVehicleCard.css';

interface SaleVehicleCardProps {
  vehicle: any;
  isSaved: boolean;
  onNavigate: (id: string) => void;
  onToggleWishlist: (e: React.MouseEvent, id: string) => void;
  onShare: (e: React.MouseEvent, id: string) => void;
}

export default function SaleVehicleCard({
  vehicle,
  isSaved,
  onNavigate,
  onToggleWishlist,
  onShare,
}: SaleVehicleCardProps) {
  const primaryImage =
    vehicle.images && vehicle.images.length > 0
      ? getImageUrl(vehicle.images[0])
      : getImageUrl();

  let badgeText: string | null = null;
  let badgeColor = '';
  const isSoldOut = vehicle.status === 'Sold Out';
  if (isSoldOut) {
    badgeText = 'SOLD OUT';
    badgeColor = '#ef4444';
  } else if (vehicle.status === 'New') {
    badgeText = 'NEW ARRIVAL';
    badgeColor = '#10b981';
  }

  return (
    <div
      className="buy-vehicle-card-link"
      onClick={() => onNavigate(vehicle._id)}
      style={{ cursor: 'pointer' }}
    >
      <div className="buy-vehicle-card card rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1.5 relative">
        <div className="buy-vehicle-img-wrap">
          <img
            src={primaryImage}
            alt={`${vehicle.make} ${vehicle.model}`}
            loading="lazy"
            className="buy-vehicle-img"
          />

          <button
            onClick={(e) => onToggleWishlist(e, vehicle._id)}
            className="buy-card-heart-btn"
            aria-label={isSaved ? 'Remove from saved' : 'Save vehicle'}
          >
            {isSaved ? (
              <Heart size={16} color="#ef4444" fill="#ef4444" />
            ) : (
              <Heart size={16} color="#475569" />
            )}
          </button>

          {badgeText && (
            <div
              className={`buy-card-status-badge ${
                isSoldOut
                  ? 'buy-card-status-badge--sold'
                  : 'buy-card-status-badge--new'
              }`}
              style={{ backgroundColor: badgeColor }}
            >
              {badgeText}
            </div>
          )}
        </div>

        <div className="buy-vehicle-body">
          <div className="buy-vehicle-tags-row">
            {vehicle.condition && (
              <span className="buy-card-tag">{vehicle.condition}</span>
            )}
            {vehicle.transmission && (
              <span className="buy-card-tag">{vehicle.transmission}</span>
            )}
          </div>

          <div className="buy-vehicle-title-row">
            <h3
              className="buy-vehicle-title"
              title={`${vehicle.make} ${vehicle.model}`}
            >
              {vehicle.make} {vehicle.model}
            </h3>
          </div>

          <p className="buy-vehicle-model">
            {vehicle.year}
            {vehicle.serviceType?.[0] ? (
              <span className="buy-vehicle-model-type">
                {' '}
                · {vehicle.serviceType[0]}
              </span>
            ) : (
              ''
            )}
          </p>

          <div className="buy-vehicle-specs">
            <span>
              <Activity size={12} /> {vehicle.mileage?.toLocaleString()} km
            </span>
            <span>
              <Fuel size={12} /> {vehicle.fuelType}
            </span>
          </div>

          {(vehicle.city || vehicle.district) && (
            <div
              className="buy-vehicle-location"
              title={
                vehicle.city
                  ? `${vehicle.city}, ${vehicle.district}`
                  : vehicle.district
              }
            >
              <MapPin size={12} />
              <span>
                {vehicle.city
                  ? `${vehicle.city}, ${vehicle.district}`
                  : vehicle.district}
              </span>
            </div>
          )}

          <div className="buy-vehicle-footer">
            <div className="buy-vehicle-price-block">
              <div className="buy-vehicle-price">
                <span className="buy-price-amount">
                  <span className="buy-price-currency">LKR </span>
                  {vehicle.askingPrice?.toLocaleString()}
                </span>
              </div>
              <div className="buy-price-note">
                {vehicle.isNegotiable ? 'Negotiable' : 'Fixed Price'}
              </div>
            </div>
            <button
              className="buy-share-btn"
              onClick={(e) => onShare(e, vehicle._id)}
              aria-label="Share"
            >
              <Share2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
