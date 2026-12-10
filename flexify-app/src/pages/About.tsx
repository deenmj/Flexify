import { useState, useEffect } from 'react';
import { Car, Tag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { vehicleApi, settingsApi, getImageUrl, type PublicStats, type Founder } from '../api';
import SEO from '../components/SEO';
import './StaticPages.css';

export default function About() {
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [founders, setFounders] = useState<Founder[]>([]);

  useEffect(() => {
    vehicleApi.getPublicStats().then(setStats).catch(console.error);
    settingsApi.getFounders().then(setFounders).catch(console.error);
  }, []);

  return (
    <div className="static-page marketplace-page">
      <SEO 
        title="About Rentify — Free Sri Lankan Vehicle Marketplace"
        description="Learn how Rentify connects rental owners, renters, vehicle buyers and sellers in Sri Lanka through free listings and direct contact."
        keywords="about Rentify, vehicle rentals Sri Lanka, buy and sell vehicles Sri Lanka, free vehicle marketplace"
        canonical="/about"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          "name": "About Rentify",
          "description": "About Rentify, a free Sri Lankan rental and vehicle-sale marketplace",
          "url": "https://rentify.lk/about",
          "mainEntity": {
            "@type": "Organization",
            "name": "Rentify",
            "url": "https://rentify.lk",
            "description": "A free Sri Lankan vehicle marketplace where people can rent vehicles and buy or sell vehicles.",
            "areaServed": "Sri Lanka"
          }
        }}
      />
      {/* Hero Section */}
      <section className="about-hero-section">
        
        {/* Background Video */}
        <video 
          autoPlay 
          loop 
          muted 
          playsInline 
          className="about-hero-video"
        >
          <source src="/give_then_updated.mp4" type="video/mp4" />
        </video>

        {/* Darkening Overlay */}
        <div className="about-hero-overlay"></div>

        {/* Text Container */}
        <div className="about-hero-content container">
          <h1 className="about-hero-title">
            About Rentify
          </h1>
          <p className="about-hero-subtitle">
            Rentify is a free Sri Lankan vehicle marketplace where people can rent vehicles and buy or sell vehicles. Find a listing, compare the details and contact the owner or seller directly.
          </p>
        </div>
      </section>

      <section className="static-content container" style={{ padding: '4rem 1.5rem' }}>
        {/* Key Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginBottom: '5rem', textAlign: 'center' }}>
          <div className="card" style={{ padding: '2rem', background: 'var(--bg-primary)', border: '1px solid var(--border-color-light)', borderRadius: '16px' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--color-primary)', fontWeight: 800, marginBottom: '0.5rem' }}>{stats ? stats.totalActiveVehicles : '—'}</h2>
            <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Active Rental Listings</p>
          </div>
          <div className="card" style={{ padding: '2rem', background: 'var(--bg-primary)', border: '1px solid var(--border-color-light)', borderRadius: '16px' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--color-primary)', fontWeight: 800, marginBottom: '0.5rem' }}>{stats ? stats.totalUsers : '—'}</h2>
            <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Registered Users</p>
          </div>
          <div className="card" style={{ padding: '2rem', background: 'var(--bg-primary)', border: '1px solid var(--border-color-light)', borderRadius: '16px' }}>
            <h2 style={{ fontSize: '2.5rem', color: 'var(--color-primary)', fontWeight: 800, marginBottom: '0.5rem' }}>{stats ? stats.totalDistricts : '—'}</h2>
            <p style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Districts in Sri Lanka</p>
          </div>
        </div>

        <div className="about-grid" style={{ gap: '3rem', marginBottom: '4rem' }}>
          <div className="about-text">
            <h2>Why Rentify Exists</h2>
            <p>Finding a rental vehicle and finding a vehicle to buy are different tasks. Rentify brings both kinds of listings into one place so people in Sri Lanka can compare options and contact the person offering the vehicle.</p>
            <p>Owners and sellers provide listing details, photos, locations, prices and contact information. Renters and buyers can use those details to decide what to ask about before making an arrangement.</p>
          </div>
          <div className="about-text">
            <h2>Our Role as a Marketplace</h2>
            <p>Rentify connects people. We do not own the listed vehicles, provide vehicle insurance, collect rental or sale payments, or guarantee a listing's condition or availability.</p>
            <p>Confirm the vehicle, the other party's authority to offer it, the price, relevant documents and the agreed terms directly. Owners and sellers remain responsible for accurate listings; renters and buyers make their own rental or purchase decisions.</p>
          </div>
        </div>
        <section aria-labelledby="about-marketplaces" style={{ marginBottom: '4rem' }}>
          <h2 id="about-marketplaces">Two Ways to Use Rentify</h2>
          <div className="about-values">
            <div className="about-value-card">
              <Car size={30} className="about-value-icon" />
              <h3>Rental Marketplace</h3>
              <p>Renters can search rental listings, filter by location and vehicle details, compare owner-set rates and contact the owner. Availability, driver options, deposits and terms are confirmed directly with the owner.</p>
              <p>Rental owners can register, choose List for Rent, add accurate details, rates, photos and a contact number, then publish and manage their listing from their dashboard.</p>
              <Link to="/explore">Browse rental vehicles</Link><br />
              <Link to="/list-vehicle">List a vehicle for rent</Link>
            </div>
            <div className="about-value-card">
              <Tag size={30} className="about-value-icon" />
              <h3>Buy &amp; Sell Marketplace</h3>
              <p>Buyers can browse sale listings, compare asking prices, read seller-provided specifications and contact the seller to discuss a viewing, inspection and purchase.</p>
              <p>Sellers can register, open their dashboard's Sales tab, choose Add Vehicle and publish accurate information, photos, an asking price and contact details. Sellers can edit or remove their listing and respond to buyers directly.</p>
              <Link to="/buy">Browse vehicles for sale</Link><br />
              <Link to="/dashboard?tab=sales&openAdd=true">List a vehicle for sale</Link>
            </div>
          </div>
        </section>

        {/* ========== FOUNDERS SECTION ========== */}
        {founders.length > 0 && (
          <div style={{ marginBottom: '5rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h2 style={{ fontSize: '2rem', color: '#0f172a', marginBottom: '0.75rem', justifyContent: 'center' }}>Meet Our Founders</h2>
              <p style={{ color: '#64748b', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
                The founders introduced by the Rentify team.
              </p>
            </div>
            <div className="founders-container">
              {founders.map((founder, idx) => (
                <div key={idx} className="founder-card">
                  <div className="card-bg">
                    <img
                      src={getImageUrl(founder.image)}
                      alt={founder.name}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(founder.name) + '&size=200&background=6366f1&color=fff';
                      }}
                    />
                  </div>
                  <div className="card-overlay">
                    <h3 className="founder-name">{founder.name}</h3>
                    <p className="founder-title">{founder.role}</p>
                    <div className="founder-description-wrapper">
                      <p className="founder-description">{founder.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <section aria-labelledby="about-principles">
          <h2 id="about-principles">Using the Marketplace</h2>
          <div className="about-values">
            <div className="about-value-card">
              <h3>Free Listings</h3>
              <p>Rentify does not charge a listing fee. Vehicle prices and rental charges are set by the owner or seller, and arrangements are agreed between the parties.</p>
            </div>
            <div className="about-value-card">
              <h3>Direct Conversations</h3>
              <p>Use listing contact options to ask questions. Keep a record of the details and terms you agree before proceeding.</p>
            </div>
            <div className="about-value-card">
              <h3>Accurate Information</h3>
              <p>Keep descriptions, photos, prices and availability up to date. A listing's presence on Rentify is not an endorsement or a vehicle inspection.</p>
            </div>
            <div className="about-value-card">
              <h3>Reporting Concerns</h3>
              <p>Use Report this Listing on a rental detail page, or visit <Link to="/contact">Contact</Link> for the published support channels. Include the listing URL and your concern.</p>
            </div>
          </div>
        </section>

      </section>
    </div>
  );
}
