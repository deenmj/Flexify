import { ChevronDown, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import './StaticPages.css';

const faqs = [
  {
    "q": "What is Rentify?",
    "a": "Rentify is a free Sri Lankan vehicle marketplace where people can rent vehicles and buy or sell vehicles. Owners and sellers publish listings, and interested renters or buyers contact them directly."
  },
  {
    "q": "Is Rentify free?",
    "a": "Browsing and publishing rental or sale listings on Rentify are free. Vehicle rental rates, sale prices and any deposit or other arrangement costs are set and agreed by the people involved."
  },
  {
    "q": "Can I rent a vehicle?",
    "a": "Yes. Open Rent a Vehicle, search and filter the listings, read the details, then contact the owner to confirm availability and agree the rental. Contacting an owner does not reserve the vehicle.",
    "link": "/explore",
    "label": "Browse rentals"
  },
  {
    "q": "Can I list a vehicle for rent?",
    "a": "Yes. Register or sign in, choose List for Rent and submit accurate vehicle details, photos, rates, location and a contact number. You can manage your listing from your dashboard.",
    "link": "/list-vehicle",
    "label": "List for rent"
  },
  {
    "q": "Can I buy a vehicle?",
    "a": "Yes. Open Buy a Vehicle, compare sale listings and contact the seller to discuss a viewing, inspection and purchase. Check the vehicle and the seller’s authority to sell it before agreeing a purchase.",
    "link": "/buy",
    "label": "Browse sale vehicles"
  },
  {
    "q": "Can I sell a vehicle?",
    "a": "Yes. Register or sign in, choose List for Sale or open the Sales tab in your dashboard, and add accurate information, photos, an asking price and contact details. Basic sale listings do not require access to the separate sale-management workspace.",
    "link": "/dashboard?tab=sales&openAdd=true",
    "label": "List for sale"
  },
  {
    "q": "How do I contact a rental owner?",
    "a": "Open the rental detail page and use its Call or WhatsApp option. Ask about availability, vehicle condition, driver options, kilometre limits, charges, pickup and return arrangements."
  },
  {
    "q": "How do I contact a seller?",
    "a": "Open the vehicle sale detail page and use the contact options the seller has provided. Ask for missing information and agree a viewing or inspection directly. If no usable contact option is shown, do not assume Rentify can make the arrangement for you."
  },
  {
    "q": "Does Rentify own the vehicles?",
    "a": "No. Listings are provided by owners and sellers. A listing on Rentify does not mean the platform owns, has inspected, insures or guarantees that vehicle."
  },
  {
    "q": "Does Rentify process rental or vehicle-sale payments?",
    "a": "No. Rentify does not collect rental or purchase payments or issue transaction refunds. Agree the price, deposit, payment method and any cancellation or refund terms directly with the owner or seller before proceeding."
  },
  {
    "q": "Does Rentify charge subscription fees?",
    "a": "No. Rentify currently does not charge subscription fees for browsing or publishing vehicle listings."
  },
  {
    "q": "How can I report a listing?",
    "a": "On a rental detail page, choose Report this Listing, explain your concern and submit the report. For a sale listing, use the published support email or phone on the Contact page and include the listing URL and your concern. Do not rely on a report being reviewed immediately.",
    "link": "/contact",
    "label": "Find support contact details"
  },
  {
    "q": "Who sets prices and confirms availability?",
    "a": "Owners and sellers set listing prices and maintain the details. Confirm availability, the final price and all terms directly with them; search filters and a visible listing are not a confirmed reservation."
  },
  {
    "q": "Can I change or cancel an arrangement?",
    "a": "Contact the owner or seller and refer to the terms you agreed. Rentify does not manage your direct arrangement, collect its payment or guarantee a refund."
  },
  {
    "q": "What should I check before agreeing?",
    "a": "Review the description and photos, ask about unclear details, inspect the vehicle where appropriate and confirm the other party’s authority to offer it. Agree relevant documents, insurance, payment and handover terms directly. Keep a record of the arrangement."
  },
  {
    "q": "How does Rentify use my information?",
    "a": "The Privacy Policy explains account and listing information, public contact details, rental contact-click analytics, browser storage and the services used by the marketplace.",
    "link": "/privacy-policy",
    "label": "Read the Privacy Policy"
  }
];

export default function FAQ() {
  return (
    <div className="static-page marketplace-page">
      <SEO
        title="FAQ — Renting, Buying & Selling Vehicles | Rentify"
        description="Answers about Rentify’s free Sri Lankan rental and vehicle-sale marketplace, publishing listings, contacting owners and sellers, payments and reporting concerns."
        canonical="/faq"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map(faq => ({
            '@type': 'Question', name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a }
          }))
        }}
      />
      <section className="static-hero section-padding">
        <div className="container">
          <Link to="/home" className="back-link" style={{ color: 'white' }}><ArrowLeft size={18} /> Back to Home</Link>
          <h1>Frequently Asked Questions</h1>
          <p>Rentals, vehicle sales, free listings and direct contact</p>
        </div>
      </section>
      <section className="static-content container">
        <div className="faq-list">
          {faqs.map(faq => (
            <details key={faq.q} className="faq-item card">
              <summary className="faq-question">
                <span>{faq.q}</span>
                <ChevronDown size={20} className="faq-arrow" aria-hidden="true" />
              </summary>
              <div className="faq-answer">
                <p>{faq.a}</p>
                {faq.link && <Link to={faq.link}>{faq.label}</Link>}
              </div>
            </details>
          ))}
        </div>
        <p style={{ textAlign: 'center', marginTop: '2rem' }}>New to Rentify? Read the <Link to="/how-it-works">step-by-step guide</Link>.</p>
      </section>
    </div>
  );
}
