import { Link } from 'react-router-dom';
import { Car, Key, ShoppingCart, Tag } from 'lucide-react';
import SEO from '../components/SEO';
import { useSectionAnchor } from '../hooks/useSectionAnchor';
import './StaticPages.css';

const journeys = [
  {
    id: 'renters', title: 'For Renters', icon: Key, link: '/explore', action: 'Find a rental vehicle',
    steps: [
      ['Search', 'Open Rent a Vehicle and search by make, model, title or location.'],
      ['Filter', 'Narrow the listings by location, price, vehicle details or driver option. Date filters are a starting point; confirm availability with the owner.'],
      ['View', 'Read the listing, inspect the photos and compare the daily, weekly or monthly rates where provided.'],
      ['Contact the owner', 'Use the listing’s Call or WhatsApp option to ask about the vehicle, availability, included kilometres and any extra charges.'],
      ['Arrange your rental', 'Agree the rental period, pickup, return, deposit, insurance and payment terms directly with the owner. A contact click does not reserve the vehicle.'],
    ],
  },
  {
    id: 'owners', title: 'For Rental Owners', icon: Car, link: '/list-vehicle', action: 'List a vehicle for rent',
    steps: [
      ['Register or sign in', 'Create an account through Sign In / Register and complete the email sign-in steps shown.'],
      ['Add a vehicle', 'Choose List for Rent to open the rental listing form.'],
      ['Add details and photos', 'Provide accurate specifications, location, rates, driver options, photos and a reachable contact number. Only list a vehicle you are authorised to offer.'],
      ['Publish', 'Submit the completed form. Open your dashboard to check your listing, edit details or change its visibility. Keep availability and rates current.'],
      ['Receive inquiries', 'Answer calls or WhatsApp messages and agree the rental directly. Confirm the renter’s suitability and the terms before handing over the vehicle.'],
    ],
  },
  {
    id: 'buyers', title: 'For Buyers', icon: ShoppingCart, link: '/buy', action: 'Browse vehicles for sale',
    steps: [
      ['Browse sale vehicles', 'Open Buy a Vehicle and use search and available filters to compare listings.'],
      ['View the details', 'Read the seller’s description, asking price, specifications, mileage and photos. Ask about anything missing or unclear.'],
      ['Contact the seller', 'Use the provided contact options to discuss availability and arrange a viewing or independent inspection.'],
      ['Arrange the purchase', 'Check the vehicle and the seller’s authority to sell it. Agree payment, paperwork and handover directly with the seller.'],
    ],
  },
  {
    id: 'sellers', title: 'For Sellers', icon: Tag, link: '/dashboard?tab=sales', action: 'Open Sales dashboard',
    steps: [
      ['Register or sign in', 'Create an account or sign in before requesting seller access.'],
      ['Request Sales Management Access', 'Submit a Sales Management Access request from the menu or your dashboard Sales tab. Once our team reviews and approves your access, List for Sale is unlocked.'],
      ['Add accurate information and photos', 'Enter the make, model, year, condition, mileage, asking price, contact preferences and clear photos. Include relevant details rather than promises you cannot support.'],
      ['Publish', 'Submit the form and review the listing. Manage your sale listings from your dashboard, updating details or removing a listing when it is no longer available.'],
      ['Respond to buyers', 'Answer inquiries and arrange viewings, inspections and any purchase directly with the buyer.'],
    ],
  },
];

export default function HowItWorks() {
  useSectionAnchor();
  return (
    <div className="static-page marketplace-page">
      <SEO title="How Rentify Works — Rent, List, Buy & Sell"
        description="Step-by-step guidance for renters, rental owners, vehicle buyers and sellers using Rentify’s free Sri Lankan marketplace."
        canonical="/how-it-works" />
      <section className="static-hero section-padding">
        <div className="container">
          <h1>How Rentify Works</h1>
          <p>Free listings. Direct contact. Rentals and vehicle sales in Sri Lanka.</p>
        </div>
      </section>
      <div className="static-content container" style={{ maxWidth: '1100px' }}>
        <p>Browse rental and sale listings without an account. Sign in to publish or manage your own listings. Rentify connects you with the person offering the vehicle; rental and purchase arrangements take place directly between the parties.</p>
        <nav aria-label="Choose your Rentify journey" className="journey-links">
          {journeys.map(journey => <a key={journey.id} href={'#' + journey.id}>{journey.title}</a>)}
        </nav>
        <div className="about-values journey-grid">
          {journeys.map(({ id, title, icon: Icon, steps, link, action }) => (
            <section key={id} id={id} className="about-value-card journey-card" aria-labelledby={id + '-heading'}>
              <h2 id={id + '-heading'}><Icon size={24} aria-hidden="true" /> {title}</h2>
              <ol>{steps.map(([heading, text]) => <li key={heading}><h3>{heading}</h3><p>{text}</p></li>)}</ol>
              <Link to={link}>{action}</Link>
            </section>
          ))}
        </div>
        <section style={{ marginTop: '2rem' }}>
          <h2>Before You Agree an Arrangement</h2>
          <p>Listing information is provided by owners and sellers. Rentify does not own the vehicles, inspect every listing, collect rental or purchase payments, or provide insurance. Confirm the details and keep a record of the terms you agree.</p>
          <p>For more help, read the <Link to="/faq">FAQ</Link> or find the published support channels on <Link to="/contact">Contact</Link>.</p>
        </section>
      </div>
    </div>
  );
}
