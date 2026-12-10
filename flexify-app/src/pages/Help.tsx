import { Search, BookOpen, MessageCircle, Shield, CreditCard, Car, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import './StaticPages.css';
import SEO from '../components/SEO';

const topics = [
  { icon: <BookOpen size={24}/>, title:'Guides & Checklists', desc:'Prepare for rentals, purchases and sale listings', link:'/guides' },
  { icon: <Search size={24} />, title: 'Finding a Vehicle', desc: 'Learn how to search and filter vehicles', link: '/explore' },
  { icon: <BookOpen size={24} />, title: 'How It Works', desc: 'Steps for renters, owners, buyers and sellers', link: '/how-it-works' },
  { icon: <Shield size={24} />, title: 'Using Rentify', desc: 'Understand the marketplace and your responsibilities', link: '/about' },
  { icon: <CreditCard size={24} />, title: 'Rental & Sale Arrangements', desc: 'Agree terms directly with owners and sellers', link: '/faq' },
  { icon: <Car size={24} />, title: 'Listing a Vehicle', desc: 'How to become an owner', link: '/list-vehicle' },
  { icon: <MessageCircle size={24} />, title: 'Contact Support', desc: 'Get help from our team', link: '/contact' },
];

export default function Help() {
  return (
    <div className="static-page">
      <SEO title="Help Center — Renting, Buying & Selling | Rentify" description="Find Rentify guides, marketplace instructions, FAQ and contact support for rental listings, vehicle sales and account questions." canonical="/help"/>
      <section className="static-hero">
        <div className="container" style={{ textAlign: 'left' }}>
          <Link to="/" className="premium-back-btn" style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1px solid rgba(255,255,255,0.2)' }}>
            <ArrowLeft size={18} />
            <span>Back to Home</span>
          </Link>
          <h1 style={{ marginTop: '1rem' }}>Help Center</h1>
          <p>How can we help you today?</p>
        </div>
      </section>
      <section className="static-content container">
        <h2>Choose a Help Topic</h2>
        <div className="help-grid">
          {topics.map((topic, i) => (
            <Link to={topic.link} key={i} className="help-card card">
              <div className="help-card-icon">{topic.icon}</div>
              <h3>{topic.title}</h3>
              <p>{topic.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
