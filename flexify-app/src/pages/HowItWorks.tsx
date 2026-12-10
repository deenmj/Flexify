import SEO from '../components/SEO';
import './StaticPages.css';
const steps = [
  ['For renters', ['Search rental vehicles', 'Filter by your needs', 'View listing details', 'Contact the owner', 'Arrange the rental directly']],
  ['For rental owners', ['Register for an account', 'Add a rental vehicle', 'Add accurate details and photos', 'Publish the listing', 'Receive and respond to inquiries']],
  ['For buyers', ['Browse vehicles for sale', 'View the listing details', 'Contact the seller', 'Arrange the purchase directly']],
  ['For sellers', ['Register for an account', 'Add a vehicle for sale', 'Add accurate information and photos', 'Publish the listing', 'Respond to buyers']],
];
export default function HowItWorks() { return <main className="static-page"><SEO title="How Rentify Works" description="How to rent, list, buy, and sell vehicles on Rentify." canonical="/how-it-works" /><section className="static-hero"><div className="container"><h1>How Rentify Works</h1><p>A free vehicle marketplace for Sri Lanka.</p></div></section><section className="static-content container">{steps.map(([heading, list]) => <article key={heading}><h2>{heading}</h2><ol>{(list as string[]).map((item) => <li key={item}>{item}</li>)}</ol></article>)}</section></main>; }
