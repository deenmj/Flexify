import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import SEO from '../components/SEO';
import { useSectionAnchor } from '../hooks/useSectionAnchor';
import './StaticPages.css';

const contents = [
  ['information', 'Information we collect'], ['use', 'How we use information'],
  ['public-content', 'Public listings and content'], ['communications', 'Communications'],
  ['cookies', 'Cookies and browser storage'], ['analytics', 'Analytics'],
  ['services', 'Third-party services and sharing'], ['security', 'Security'],
  ['retention', 'Retention'], ['rights', 'Your choices and rights'],
  ['children', 'Children’s privacy'], ['changes', 'Changes'], ['contact', 'Contact'],
];

export default function PrivacyPolicy() {
  useSectionAnchor();
  return (
    <div className="static-page marketplace-page">
      <SEO title="Privacy Policy | Rentify Sri Lanka"
        description="How Rentify handles account details, rental and sale listings, images, contact inquiries, browser storage and third-party services, and how to make a privacy request."
        canonical="/privacy-policy"
        jsonLd={{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Rentify Privacy Policy', url: 'https://rentify.lk/privacy-policy', dateModified: '2026-12-10' }} />
      <header className="static-hero section-padding">
        <div className="container">
          <Shield size={32} aria-hidden="true" />
          <h1>Privacy Policy</h1>
          <p>Last updated: <time dateTime="2026-12-10">10 December 2026</time></p>
        </div>
      </header>
      <article className="static-content container policy-content">
        <p>This policy explains how Rentify handles information when you use our Sri Lankan vehicle rental and buy/sell marketplace. It covers information you provide, information created by marketplace activity, and services used to operate the site.</p>
        <nav aria-label="Privacy policy contents" className="policy-contents">
          <h2>On This Page</h2>
          <ul>{contents.map(([id, title]) => <li key={id}><a href={'#' + id}>{title}</a></li>)}</ul>
        </nav>

        <section id="information">
          <h2>1. Information We Collect</h2>
          <ul>
            <li><strong>Account information:</strong> your name, email, phone number, address and profile image where provided; account role and status; saved rental/sale wishlists; and notification preferences. Local sign-in uses a hashed password, email confirmation codes and password-reset information.</li>
            <li><strong>Google sign-in:</strong> if you choose it, we receive your Google profile name, email address and profile image to create or locate your account. We do not receive your Google password.</li>
            <li><strong>Rental listings:</strong> vehicle specifications, descriptions, photos, location/address and coordinates, rental rates, driver options, availability-related records and contact details.</li>
            <li><strong>Sale listings:</strong> specifications, registration or vehicle identifiers where entered, mileage, condition, descriptions, images, location, asking or recorded agreed prices, seller display name, contact number and preferences. Staff-managed listings can also contain owner contact details and staff assignments for managing the listing.</li>
            <li><strong>Interactions and content:</strong> rental Call/WhatsApp button events, saved listings, reviews and ratings where submitted, and feedback/report text, optional reply email and device details if supplied. Existing rental request records can include the parties, vehicle, dates, quoted amount, status and cancellation reason.</li>
            <li><strong>Technical and security information:</strong> connection details needed to deliver the service and limit abuse, such as IP addresses and request times. Administrative audit records include the action, relevant account or resource, time, IP address and browser user-agent. Hosting services may keep operational request/error logs.</li>
          </ul>
          <p>If you use the location tool, typed place searches are sent to OpenStreetMap’s Nominatim service. Choosing Use My Location asks your browser for permission; the coordinates are used for location lookup and filtering. Location details you put in a published listing can become public.</p>
        </section>

        <section id="use">
          <h2>2. How We Use Information</h2>
          <p>We use information to create and authenticate accounts, publish and manage listings, provide search and location filters, maintain wishlists, display contact options, send service emails and notifications, review reports, moderate content, measure rental inquiries and protect the platform against misuse.</p>
          <p>Authorised staff and administrators access information needed for account support, listing management, moderation and security. Account and listing data is stored in our database infrastructure; images are handled by the image service described below.</p>
        </section>

        <section id="public-content">
          <h2>3. Public Listings and User-Generated Content</h2>
          <p>Published vehicle descriptions, images, prices, location information and listing contact details are available to visitors. Rental listing information can include the owner’s name, email, phone and profile image. Sale listings can show a seller display name, contact number and assigned staff contact information. Reviews shown on listings can include the reviewer’s name, rating and comment.</p>
          <p>Original-owner contact details kept for sale management are excluded from public sale-listing responses. They remain available through authorised management functions. Do not put information you want kept private into public descriptions or images, or publish someone else’s personal details without their permission.</p>
          <p>Public information can be copied, shared or indexed by others. Removing it from Rentify does not guarantee removal of copies, search results or information already received by another person.</p>
        </section>

        <section id="communications">
          <h2>4. Communications and Inquiries</h2>
          <p>Call and WhatsApp links connect you to an owner or seller through your phone or the external service. Rentify records rental contact-button activity, but does not record your call audio or the content of your external WhatsApp conversation. Those conversations are handled by the participants and their communication providers.</p>
          <p>Feedback and listing reports submitted to Rentify are stored for moderation and support. The Contact form sends your name, email, subject and message to the configured support inbox through Brevo, with your email as the reply address. Information you send to a published support email or phone is handled to respond to your request. Account confirmation, password reset and other service notifications use the email service described below. Optional staff notification-email settings apply where that feature is available.</p>
        </section>

        <section id="cookies">
          <h2>5. Cookies and Browser Storage</h2>
          <p>Rentify stores a sign-in token and account information in your browser’s local storage so you can remain signed in. Signing out clears those saved sign-in values. Session storage is used for rental listing drafts, selected make/model values, scroll restoration and error-recovery state.</p>
          <p>You can clear site data through your browser, but this can sign you out and remove unsent drafts or preferences. Closing a tab normally ends its session storage, although browsers can restore sessions. External services may use cookies or similar technology under their own policies. We do not describe all third-party storage as essential or promise that external services perform no tracking.</p>
        </section>

        <section id="analytics">
          <h2>6. Marketplace Analytics</h2>
          <p>Rental contact-button events record the vehicle, Call or WhatsApp action, time and, where available, the signed-in account. Related event records identify the vehicle owner. Totals and time-based reports help owners and authorised staff understand inquiries. A button click is not proof of a completed call, rental or purchase.</p>
          <p>The current application does not include a Google Analytics or Google AdSense integration. If advertising or additional analytics are introduced, the privacy information and any required choices will need to be updated before those services are used.</p>
        </section>

        <section id="services">
          <h2>7. Third-Party Services and Sharing</h2>
          <ul>
            <li><strong>Cloudinary:</strong> stores and delivers uploaded profile, vehicle and founder images. Image requests are sent to its infrastructure. See <a href="https://cloudinary.com/privacy" rel="noreferrer">Cloudinary’s privacy information</a>.</li>
            <li><strong>Brevo:</strong> delivers service emails and processes recipient addresses, message content and delivery information. See <a href="https://www.brevo.com/legal/privacypolicy/" rel="noreferrer">Brevo’s privacy information</a>.</li>
            <li><strong>Google:</strong> provides optional sign-in and hosted fonts. Sign-in shares the profile information described above; font loading makes a request from your browser. See <a href="https://policies.google.com/privacy" rel="noreferrer">Google’s Privacy Policy</a>.</li>
            <li><strong>OpenStreetMap/Nominatim:</strong> handles location searches and reverse lookups. Place queries or coordinates are sent when you use these functions. See <a href="https://osmfoundation.org/wiki/Privacy_Policy" rel="noreferrer">OpenStreetMap Foundation’s Privacy Policy</a>.</li>
            <li><strong>Image and avatar sources:</strong> some pages load illustration/fallback images from Unsplash and generate fallback avatars through UI Avatars. Avatar requests can include a display name. Loading external images also sends connection information to their providers. See <a href="https://unsplash.com/privacy" rel="noreferrer">Unsplash’s privacy information</a> and the <a href="https://ui-avatars.com/" rel="noreferrer">UI Avatars service</a>.</li>
            <li><strong>Hosting and database services:</strong> operate the website, API, stored records and operational infrastructure. They may process connection details, logs and stored data to provide those services.</li>
          </ul>
          <p>These services may process information outside Sri Lanka. Their own policies and service arrangements apply to their processing; this policy does not promise that all information stays in Sri Lanka. We may also disclose information when required by applicable law or where necessary to investigate misuse or protect people and the service.</p>
          <p>Following an external contact, image or website link takes you to a service with its own privacy practices. Share only the information needed for your arrangement.</p>
        </section>

        <section id="security">
          <h2>8. Security</h2>
          <p>We use password hashing, sign-in checks and role/ownership permissions to help protect accounts and management functions. Public listing data is intended to be accessible. No website or transmission method is completely secure, and we do not guarantee total privacy or security.</p>
          <p>Keep your password and sign-in codes private, sign out on shared devices and tell us if you suspect unauthorised account use. Do not send passwords, reset links or sign-in codes in a support request.</p>
        </section>

        <section id="retention">
          <h2>9. Retention</h2>
          <p>Account, listing, inquiry and support records are kept while needed to provide the marketplace, manage accounts and listings, investigate concerns and meet applicable obligations. Some existing rental records and administrative audit history remain available for those purposes. There is no automatic fixed-period purge for all account and listing information.</p>
          <p>Hiding or marking a listing unavailable is not the same as deleting the underlying record. A deletion request may require review of related records and retention needs. Backups, provider records and copies held by other people may not disappear immediately or be under Rentify’s direct control.</p>
        </section>

        <section id="rights">
          <h2>10. Your Choices and Privacy Requests</h2>
          <ul>
            <li>Use <Link to="/profile">Profile</Link> to update the editable details shown there, and your dashboard to edit or remove your listings and manage saved vehicles.</li>
            <li>Decline browser location permission, enter a place manually, sign out, or clear local browser data. These choices can affect related features.</li>
            <li>Contact us to request access to information about your account, correction, deletion, or to raise a concern about its use. Depending on applicable law, you may also have rights to object, restrict processing or withdraw consent where processing relies on it.</li>
          </ul>
          <p>Use the contact route below and describe the request. We may need to confirm that the request comes from the account holder before disclosing or changing data. Requests are assessed under applicable law and relevant retention obligations; there is no automated account-erasure button currently offered in Profile.</p>
        </section>

        <section id="children">
          <h2>11. Children’s Privacy</h2>
          <p>Rentify is not directed at children. If you are a parent or guardian and believe a child has provided personal information, contact us with enough detail to locate the account or content so we can review the request. This statement does not mean the application performs an age check on every visitor.</p>
        </section>

        <section id="changes">
          <h2>12. Changes to This Policy</h2>
          <p>We may update this page when marketplace features, service providers or privacy practices change. The date at the top shows the latest revision. Changes that require additional notice or choices will be handled as required by applicable law.</p>
        </section>

        <section id="contact">
          <h2>13. Contact About Privacy</h2>
          <p>Use the published support email or phone on the <Link to="/contact">Contact page</Link> and state that your request concerns privacy. Include the account email or listing URL needed to find the relevant information, but do not include passwords or sign-in codes.</p>
          <p>For information about the Sri Lankan data protection regulator, visit the <a href="https://www.dpa.gov.lk/" rel="noreferrer">Data Protection Authority</a>.</p>
        </section>
      </article>
    </div>
  );
}
