import { useState, useEffect, useRef, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ChevronLeft, ChevronRight, Shield, Clock, Users, Star, ArrowRight, Car, Truck, Bus, Compass, Key, ShoppingCart, Activity, MapPin, Tag } from 'lucide-react';
import { Row, Col, Modal } from 'antd';
import { vehicleApi, salesApi, getImageUrl, type Vehicle, type PublicStats } from '../api';
import { useAuth } from '../context/AuthContext';
import { useIsMobile } from '../hooks/useIsMobile';
import SEO from '../components/SEO';
import VehicleCard from '../components/VehicleCard';
import './Home.css';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [userFeaturedCount, setUserFeaturedCount] = useState(0);
  const [salesVehicles, setSalesVehicles] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState<PublicStats | null>(null);

  const vehicleScrollRef = useRef<HTMLDivElement>(null);
  const salesScrollRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  useEffect(() => {
    // Fetch rental vehicles
    vehicleApi.getAll({ limit: '12', sort: 'popular' }).then((response) => {
      const data = response.vehicles || [];
      if (user) {
        let ownCount = 0;
        const filteredVehicles = data.filter((v: any) => {
          const ownerId = typeof v.owner === 'object' ? (v.owner as any)._id : v.owner;
          if (ownerId === user._id) {
            ownCount++;
            return false;
          }
          return true;
        });
        setVehicles(filteredVehicles);
        setUserFeaturedCount(ownCount);
      } else {
        setVehicles(data);
        setUserFeaturedCount(0);
      }
    }).catch(console.error);

    // Fetch sales vehicles
    salesApi.getActiveSales({}).then((data) => {
      setSalesVehicles(Array.isArray(data) ? data.slice(0, 12) : []);
    }).catch(console.error);

    vehicleApi.getPublicStats().then(setStats).catch(console.error);
  }, [user]);

  const scroll = (ref: React.RefObject<HTMLDivElement | null>, dir: 'left' | 'right') => {
    if (ref.current) {
      const amount = 340;
      ref.current.scrollBy({ left: dir === 'right' ? amount : -amount, behavior: 'smooth' });
    }
  };

  const MotorbikeIcon = (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="5.5" cy="16.5" r="3" />
      <circle cx="18.5" cy="16.5" r="3" />
      <path d="M5.5 16.5h4.5l3-5.5h3.5l2 5.5" />
      <path d="M4 12.5h4.5l2.5-2.5h4.5l1.5 2" />
      <path d="M14.5 7.5h2.2l1.8 9" />
      <path d="M2.5 14.5h2.5" />
    </svg>
  );

  const ThreeWheelerIcon = (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 15.5V10a3.5 3.5 0 0 1 3.5-3.5h6a2.5 2.5 0 0 1 2.4 1.8L17.2 12H19a2 2 0 0 1 2 2v1.5h-1.8" />
      <path d="M9.2 15.5h5.8" />
      <path d="M11 6.5V12" />
      <path d="M4 12h13.2" />
      <circle cx="7" cy="16.5" r="2.2" />
      <circle cx="17.2" cy="16.5" r="2.2" />
    </svg>
  );

  const categories: Array<{ name: string; icon: ReactNode; link?: string; comingSoon?: boolean }> = [
    { name: 'Cars', icon: <Car size={28} strokeWidth={1.2} />, link: '/explore?type=Car' },
    { name: 'SUVs', icon: <Compass size={28} strokeWidth={1.2} />, link: '/explore?type=SUV' },
    { name: 'Vans', icon: <Bus size={28} strokeWidth={1.2} />, link: '/explore?type=Van' },
    { name: 'Trucks', icon: <Truck size={28} strokeWidth={1.2} />, link: '/explore?type=Truck' },
    { name: 'Bikes', icon: MotorbikeIcon, link: '/explore?type=Bike' },
    { name: 'Three Wheelers', icon: ThreeWheelerIcon, comingSoon: true },
  ];

  return (
    <div className="home-page">
      <SEO
        title="Rent, Buy & Sell Vehicles in Sri Lanka | Rentify"
        description="Rentify is a free Sri Lankan vehicle marketplace where people can rent vehicles and buy or sell vehicles. Browse listings and contact owners or sellers directly."
        keywords="rent a car Sri Lanka, car rental Colombo, bike rental Sri Lanka, self drive vehicles Sri Lanka, rent van Kandy, vehicle hire Galle, SUV rental island wide, Rentify Sri Lanka, peer to peer car rental, cheap car rent Colombo"
        canonical="/home"
        ogTitle="Rent, Buy & Sell Vehicles in Sri Lanka — Rentify"
        ogDescription="Browse rental and sale listings in Sri Lanka, list your vehicle for free, and arrange rentals or purchases directly with the owner or seller."
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "name": "Rentify",
            "alternateName": "Rentify Sri Lanka",
            "url": "https://rentify.lk",
            "description": "A free Sri Lankan vehicle marketplace where people can rent vehicles and buy or sell vehicles.",
            "potentialAction": {
              "@type": "SearchAction",
              "target": {
                "@type": "EntryPoint",
                "urlTemplate": "https://rentify.lk/explore?q={search_term_string}"
              },
              "query-input": "required name=search_term_string"
            }
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": "Rentify",
            "url": "https://rentify.lk",
            "logo": "https://rentify.lk/favicon.png",
            "description": "A free Sri Lankan marketplace connecting rental owners, renters, vehicle buyers and sellers.",
            "areaServed": {
              "@type": "Country",
              "name": "Sri Lanka"
            },
            "sameAs": [],
            "contactPoint": {
              "@type": "ContactPoint",
              "contactType": "customer support",
              "url": "https://rentify.lk/contact"
            }
          }
        ]}
      />

      <div className="home-top-stack">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-bg">
          <img src="https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=2069&q=80" alt="" className="hero-bg-img" />
          <div className="hero-overlay" />
        </div>
        <div className="hero-content container">
          <div className="hero-badge animate-fade-in">
            <Star size={14} /> Free Sri Lankan Vehicle Marketplace
          </div>
          <h1 className="hero-title animate-fade-in-up">
            Rent, Buy or Sell <br />
            <span className="hero-highlight">Vehicles in Sri Lanka</span>
          </h1>
          <p className="hero-subtitle animate-fade-in-up">
            Rentify is a free Sri Lankan vehicle marketplace where people can rent vehicles and buy or sell vehicles. Browse listings and contact owners or sellers directly.
          </p>
          <form
            className="hero-search animate-fade-in-up"
            onSubmit={(e) => {
              e.preventDefault();
              const trimmed = searchQuery.trim();
              navigate(`/explore${trimmed ? `?q=${encodeURIComponent(trimmed)}` : ''}`);
            }}
          >
            <div className="hero-search-inner">
              <Search size={18} className="hero-search-icon" />
              <input
                type="search"
                enterKeyHint="search"
                placeholder={isMobile ? "Search rental vehicles, models, places..." : "Search vehicles, brands, locations..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="hero-search-input"
              />
              <button
                type="submit"
                className={`btn btn-primary hero-search-btn ${searchQuery.trim() ? 'hero-search-btn--active' : ''}`}
              >
                Search
              </button>
            </div>
          </form>

          {/* Primary CTA Buttons */}
          <div className="hero-cta-buttons animate-fade-in-up">
            <Link to="/explore" className="hero-cta-btn hero-cta-btn--rent" id="hero-rent-btn">
              <Key size={20} strokeWidth={2} />
              <span>Rent a Vehicle</span>
            </Link>
            <Link to="/buy" className="hero-cta-btn hero-cta-btn--buy" id="hero-buy-btn">
              <ShoppingCart size={20} strokeWidth={2} />
              <span>Buy a Vehicle</span>
            </Link>
          </div>

          <div className="hero-stats animate-fade-in-up">
            <div className="hero-stat">
              <span className="hero-stat-number">{stats?.totalActiveVehicles || 0}</span>
              <span className="hero-stat-label">Rental Listings</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat">
              <span className="hero-stat-number">{stats?.totalOwners || 0}</span>
              <span className="hero-stat-label">Vehicle Owners</span>
            </div>
            <div className="hero-stat-divider" />
            <div className="hero-stat">
              <span className="hero-stat-number">{stats?.totalDistricts || 0}</span>
              <span className="hero-stat-label">Districts</span>
            </div>
          </div>
        </div>
      </section>

      {/* Rental Categories — BEFORE Featured Vehicles */}
      <section className="categories-section section-padding">
        <div className="container">
          <h2 className="section-title text-center">Browse by Category</h2>
          <p className="section-subtitle text-center">Find the perfect vehicle type for your needs</p>
          <div className="categories-grid">
            {categories.map((cat) => (
              cat.comingSoon ? (
                <button
                  type="button"
                  key={cat.name}
                  className="category-card-luxury"
                  onClick={() => Modal.info({
                    title: 'Coming Soon',
                    content: `${cat.name} rentals will be available soon on Rentify.`,
                    centered: true,
                    okText: 'OK',
                  })}
                >
                  <div className="category-icon-wrap">
                    {cat.icon}
                  </div>
                  <h3 className="category-name">{cat.name}</h3>
                </button>
              ) : (
                <Link to={cat.link!} key={cat.name} className="category-card-luxury">
                  <div className="category-icon-wrap">
                    {cat.icon}
                  </div>
                  <h3 className="category-name">{cat.name}</h3>
                </Link>
              )
            ))}
          </div>
        </div>
      </section>
      </div>

      {/* Featured Rental Vehicles */}
      <section className="vehicles-section section-padding">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Rentals</h2>
              <p className="section-subtitle">Browse rental listings and compare owner-set rates</p>
              {userFeaturedCount > 0 && (
                <div style={{ marginTop: '0.5rem', display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'var(--bg-secondary)', padding: '4px 12px', borderRadius: '100px', fontSize: '0.85rem', color: 'var(--primary-color)', border: '1px solid var(--border-color)' }}>
                  <Star size={14} fill="currentColor" /> {userFeaturedCount} of your vehicles are featured here!
                </div>
              )}
            </div>
            <div className="scroll-controls featured-scroll-controls">
              <button className="scroll-btn" onClick={() => scroll(vehicleScrollRef, 'left')} aria-label="Previous"><ChevronLeft size={20} /></button>
              <button className="scroll-btn" onClick={() => scroll(vehicleScrollRef, 'right')} aria-label="Next"><ChevronRight size={20} /></button>
            </div>
          </div>
          <div className="scroll-container featured-scroll" ref={vehicleScrollRef}>
            {vehicles.slice(0, 12).map((vehicle) => (
              <VehicleCard key={vehicle._id} vehicle={vehicle} />
            ))}
            {vehicles.length === 0 && (
              <div className="empty-state-card" style={{ width: '100%', textAlign: 'center', padding: '3rem', background: 'rgba(255,255,255,0.05)', borderRadius: '1rem', border: '1px dashed var(--border-color)' }}>
                <Car size={40} style={{ color: 'var(--text-tertiary)', marginBottom: '1rem' }} />
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>No featured vehicles available yet.</p>
                <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>List your vehicle to see it here!</p>
              </div>
            )}
          </div>
          <div className="section-footer">
            <Link to="/explore" className="btn btn-secondary">
              View All Rentals <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Vehicles for Sale */}
      <section className="sales-section section-padding">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Vehicles for Sale</h2>
              <p className="section-subtitle">Compare seller-provided details and asking prices</p>
            </div>
            <div className="scroll-controls featured-scroll-controls">
              <button className="scroll-btn" onClick={() => scroll(salesScrollRef, 'left')} aria-label="Previous"><ChevronLeft size={20} /></button>
              <button className="scroll-btn" onClick={() => scroll(salesScrollRef, 'right')} aria-label="Next"><ChevronRight size={20} /></button>
            </div>
          </div>
          <div className="scroll-container featured-scroll" ref={salesScrollRef}>
            {salesVehicles.map((vehicle) => {
              const primaryImage = vehicle.images && vehicle.images.length > 0
                ? getImageUrl(vehicle.images[0])
                : getImageUrl();
              return (
                <div
                  key={vehicle._id}
                  className="sale-card card"
                  onClick={() => navigate(`/buy/${vehicle._id}`)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && navigate(`/buy/${vehicle._id}`)}
                >
                  <div className="sale-card-img-wrap">
                    <img
                      src={primaryImage}
                      alt={`${vehicle.make} ${vehicle.model}`}
                      loading="lazy"
                      className="sale-card-img"
                    />
                    <span className="sale-card-badge">For Sale</span>
                  </div>
                  <div className="sale-card-body">
                    <div className="sale-card-tags">
                      {vehicle.condition && <span className="v-card-tag">{vehicle.condition}</span>}
                      {vehicle.transmission && <span className="v-card-tag">{vehicle.transmission}</span>}
                    </div>
                    <h3 className="sale-card-title">{vehicle.make} {vehicle.model}</h3>
                    <p className="sale-card-sub">{vehicle.year}{vehicle.fuelType ? ` · ${vehicle.fuelType}` : ''}</p>
                    <div className="sale-card-specs">
                      {vehicle.mileage != null && (
                        <span><Activity size={12} /> {vehicle.mileage?.toLocaleString()} km</span>
                      )}
                      {(vehicle.city || vehicle.district) && (
                        <span><MapPin size={12} /> {vehicle.city || vehicle.district}</span>
                      )}
                    </div>
                    <div className="sale-card-footer">
                      <div>
                        <span className="sale-price-amount"><span className="price-currency-prefix">LKR </span>{vehicle.askingPrice?.toLocaleString()}</span>
                        <span className="sale-price-note">{vehicle.isNegotiable ? ' · Negotiable' : ' · Fixed'}</span>
                      </div>
                      <Tag size={14} className="sale-tag-icon" />
                    </div>
                  </div>
                </div>
              );
            })}
            {salesVehicles.length === 0 && (
              <div className="empty-state-card" style={{ width: '100%', textAlign: 'center', padding: '3rem', background: 'rgba(255,255,255,0.05)', borderRadius: '1rem', border: '1px dashed var(--border-color)' }}>
                <ShoppingCart size={40} style={{ color: 'var(--text-tertiary)', marginBottom: '1rem' }} />
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>No vehicles for sale yet.</p>
              </div>
            )}
          </div>
          <div className="section-footer">
            <Link to="/buy" className="btn btn-sale-view">
              View All Sales <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section section-padding">
        <div className="container">
          <div className="section-header text-center block">
            <h2 className="section-title">Your Journey, Your Way</h2>
            <p className="section-subtitle">Rental listings and vehicle sales, with direct contact</p>
          </div>
          <Row gutter={isMobile ? [12, 16] : [32, 32]} className="features-row stagger-children">
            <Col xs={8} md={8} lg={8}>
              <div className="feature-card animate-fade-in-up">
                <div className="feature-icon-wrap">
                  <Shield size={40} strokeWidth={1.5} />
                </div>
                <h3>Direct Contact</h3>
                <p>Contact owners and sellers to ask questions, confirm details and agree arrangements.</p>
              </div>
            </Col>
            <Col xs={8} md={8} lg={8}>
              <div className="feature-card animate-fade-in-up">
                <div className="feature-icon-wrap">
                  <Clock size={40} strokeWidth={1.5} />
                </div>
                <h3>Flexible Rentals</h3>
                <p>Compare the rental periods and rates offered in each listing, then confirm availability with the owner.</p>
              </div>
            </Col>
            <Col xs={8} md={8} lg={8}>
              <div className="feature-card animate-fade-in-up">
                <div className="feature-icon-wrap">
                  <Users size={40} strokeWidth={1.5} />
                </div>
                <h3>Buy & Sell</h3>
                <p>Browse sale vehicles or publish your own sale listing for free.</p>
              </div>
            </Col>
          </Row>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section section-padding">
        <div className="container">
          <div className="cta-card">
            <h2>Ready to List Your Vehicle?</h2>
            <p>Create an account, add accurate details and photos, and receive rental inquiries or buyer interest.</p>
            <div className="hero-cta-buttons">
              <Link to="/list-vehicle" className="btn btn-primary btn-lg">List for Rent <ArrowRight size={18} /></Link>
              {(!user || user.hasSalesAccess === true || ['staff', 'subadmin', 'admin', 'superadmin'].includes(user.role)) ? (
                <Link to="/dashboard?tab=sales&openAdd=true" className="btn btn-primary btn-lg">List for Sale <ArrowRight size={18} /></Link>
              ) : (
                <Link to="/dashboard?tab=sales" className="btn btn-primary btn-lg">Request Sales Access <ArrowRight size={18} /></Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
