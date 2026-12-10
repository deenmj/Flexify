import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { useSectionAnchor } from '../hooks/useSectionAnchor';
import './StaticPages.css';

const sections = [
  [
    "service",
    "The Marketplace",
    "Rentify is a free Sri Lankan vehicle marketplace where people can rent vehicles and buy or sell vehicles. We provide listing, search and contact tools. We do not own the listed vehicles, act as a party to users’ rental or sale agreements, inspect every vehicle, provide insurance or guarantee a transaction."
  ],
  [
    "accounts",
    "Accounts and Access",
    "Provide accurate account details and keep your password and sign-in codes private. Use only your own account or one you are authorised to manage. You are responsible for the content and actions you submit through it. Tell us if you suspect unauthorised access. Only enter an arrangement when you have the legal capacity and any permissions it requires."
  ],
  [
    "rental-listings",
    "Rental Listings and Owner Responsibilities",
    "Only list a vehicle you own or are authorised to offer for rent. Describe its condition, location, equipment, driver options, availability and rates accurately, using current photos. Explain kilometre limits, extra charges, deposits, pickup and return requirements directly to the renter. Keep the listing up to date and make sure the vehicle and the proposed use meet applicable requirements."
  ],
  [
    "renters",
    "Renter Responsibilities",
    "Read the listing, ask about missing details and confirm availability before travelling or paying. Check your eligibility to drive the particular vehicle and discuss licence, insurance and permitted-use requirements with the owner. Inspect and document the vehicle at handover, follow the agreed use and return terms, and report damage or changes promptly to the owner."
  ],
  [
    "sale-listings",
    "Sale Listings and Seller Responsibilities",
    "Only offer a vehicle you are authorised to sell. Give accurate specifications, condition, mileage and asking price, and disclose material issues you know about. Use photos you have permission to publish. Respond honestly to buyers and remove or update the listing when availability changes. A published listing is not proof that Rentify has inspected the vehicle or approved its ownership documents."
  ],
  [
    "buyers",
    "Buyer Responsibilities",
    "Assess the listing and the seller’s authority to offer the vehicle. Arrange an independent inspection where appropriate, check documents and ask about condition, service history and outstanding finance. Agree the final price, paperwork and handover directly. Use current official guidance for ownership-transfer requirements; an advertisement alone does not transfer ownership."
  ],
  [
    "accuracy",
    "Listing Accuracy and Availability",
    "Owners and sellers are responsible for their listings. Prices, descriptions and availability can change; confirm them directly before agreeing an arrangement. Search results, status labels and contact-button clicks are not a reservation, a vehicle warranty or a confirmed purchase. Correct material mistakes promptly and do not conceal defects or publish misleading photos."
  ],
  [
    "content",
    "User-Generated Content",
    "You are responsible for descriptions, photos, reviews, reports and other content you submit. Do not publish personal details about another person without permission. Reviews and reports should reflect the facts of your experience and must not contain threats or harassment. We may review, hide or remove content that breaches these terms or applicable requirements."
  ],
  [
    "communication",
    "Communication",
    "Use listing contact details for legitimate vehicle inquiries. Do not spam, harass or pressure other users. Phone and WhatsApp conversations take place through external providers, under their own terms. Keep a record of the vehicle details and terms you agree. Rentify does not monitor or record the content of your external calls or WhatsApp messages."
  ],
  [
    "arrangements",
    "Rental and Sale Arrangements",
    "Agree all material terms directly with the other party before proceeding. For rentals, discuss the period, driver arrangements, price, kilometres, deposit, insurance, cancellation, pickup and return. For sales, agree inspection, price, payment, documents and handover. Rentify does not collect rental or sale payments, hold deposits, provide escrow or issue transaction refunds. Each party must follow applicable law and their agreement."
  ],
  [
    "prohibited",
    "Prohibited Activity",
    "Do not list stolen vehicles, impersonate another person, misrepresent ownership or condition, submit fraudulent inquiries, publish unlawful content, infringe intellectual property, collect others’ details for unrelated purposes, or attempt to bypass account permissions or disrupt the service. Do not use listings or messages to distribute malicious links or obtain passwords or sign-in codes."
  ],
  [
    "reports",
    "Reporting Concerns",
    "Use Report this Listing on rental detail pages or contact Rentify with the relevant listing URL and a factual explanation. We may ask for information needed to assess the concern. A report is not a promise of immediate review, compensation or a particular outcome. For urgent danger or suspected crime, contact the appropriate local authority rather than relying on a marketplace report."
  ],
  [
    "suspension",
    "Moderation and Account Suspension",
    "We may restrict accounts or hide or remove listings where needed to address misuse, misleading information, security concerns or breaches of these terms. You can contact us about a restriction. Platform moderation does not settle a private dispute or cancel obligations you have already agreed with another person. We may retain relevant records as explained in the Privacy Policy."
  ],
  [
    "ip",
    "Intellectual Property",
    "You retain ownership of content you create. By submitting it, you give Rentify permission to store, process and display it as needed to operate and promote the relevant marketplace listing and provide the service. Submit only content you own or have permission to use. Rentify’s branding and other site content may not be copied in a way that infringes rights or falsely implies endorsement."
  ],
  [
    "availability",
    "Platform Availability and Limits",
    "The site, listing information and contact tools may be unavailable or contain errors. We do not promise uninterrupted access, successful inquiries or a particular rental or sale outcome. Assess the vehicle and the other party before proceeding. These terms do not seek to exclude responsibilities or rights that cannot lawfully be excluded."
  ],
  [
    "privacy",
    "Privacy",
    "The Privacy Policy explains account and listing information, public contact details, inquiries, browser storage, service providers and privacy requests. Avoid including information you want kept private in public listings or images."
  ],
  [
    "changes",
    "Changes to These Terms",
    "We may update these terms when the service or its rules change. The date above identifies the current version. We will provide additional notice where required. Review the current terms before using the marketplace or making a new arrangement."
  ],
  [
    "contact",
    "Contact",
    "Use the Contact page for Rentify’s published support channels. Include the account email or listing URL relevant to your question. Do not send passwords, sign-in codes or unnecessary personal documents."
  ]
];

export default function TermsAndConditions() {
  useSectionAnchor();
  return (
    <div className="static-page marketplace-page">
      <SEO title="Terms and Conditions | Rentify Sri Lanka" description="Rules for Rentify accounts, rental and sale listings, direct arrangements, user responsibilities, content, reporting and platform availability." canonical="/terms-and-conditions" />
      <header className="static-hero section-padding"><div className="container">
        <h1>Terms and Conditions</h1>
        <p>Last updated: <time dateTime="2026-12-10">10 December 2026</time></p>
      </div></header>
      <article className="static-content container policy-content">
        <p>These terms describe the rules for using Rentify. Read them together with our <Link to="/privacy-policy">Privacy Policy</Link>. If you do not agree to the rules, do not create listings or use the marketplace’s account services.</p>
        <nav className="policy-contents" aria-label="Terms contents"><h2>On This Page</h2><ul>
          {sections.map(([id,title]) => <li key={id}><a href={'#'+id}>{title}</a></li>)}
        </ul></nav>
        {sections.map(([id,title,text],index) => <section id={id} key={id}>
          <h2>{index+1}. {title}</h2><p>{text}</p>
          {id === 'privacy' && <Link to="/privacy-policy">Read the Privacy Policy</Link>}
          {id === 'contact' && <Link to="/contact">Contact Rentify</Link>}
        </section>)}
        <p style={{marginTop:'2rem'}}>New to the marketplace? Read <Link to="/how-it-works">How It Works</Link> and the <Link to="/faq">FAQ</Link>.</p>
      </article>
    </div>
  );
}
