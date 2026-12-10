import {Link} from 'react-router-dom';
import SEO from '../components/SEO';
import {guides,guideWordCount} from '../data/guides';
import './StaticPages.css';
export default function Guides(){
  return <div className="static-page marketplace-page">
    <SEO title="Vehicle Rental, Buying & Selling Guides | Rentify" description="Practical guides for Sri Lankan renters, owners, buyers and sellers: rental checklists, family trips, owner questions, used-vehicle checks and better sale listings." canonical="/guides"/>
    <header className="static-hero section-padding"><div className="container"><h1>Guides &amp; Resources</h1><p>Prepare for a rental, compare a vehicle or create a useful listing.</p></div></header>
    <section className="static-content container">
      <h2>Practical Marketplace Guides</h2>
      <p>These guides help you prepare questions and records. Confirm vehicle details and terms directly, and use qualified advice or current official guidance when needed.</p>
      <div className="about-values guide-grid">
        {guides.map(guide=><article className="about-value-card" key={guide.slug}>
          <p>{guide.category} · {Math.max(1,Math.ceil(guideWordCount(guide)/200))} min read</p>
          <h2><Link to={'/guides/'+guide.slug}>{guide.title}</Link></h2>
          <p>{guide.description}</p>
          <Link to={'/guides/'+guide.slug} aria-label={'Read '+guide.title}>Read the full guide →</Link>
        </article>)}
      </div>
      <p style={{marginTop:'2rem'}}>Start with <Link to="/how-it-works">How It Works</Link>, <Link to="/explore">rental listings</Link> or <Link to="/buy">vehicles for sale</Link>.</p>
    </section>
  </div>;
}
